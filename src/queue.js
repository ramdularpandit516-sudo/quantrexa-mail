const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const config = require('./config');
const mailer = require('./mailer');

const QUEUE_FILE = path.join(config.dataDir, 'queue.json');
const EVENTS_FILE = path.join(config.dataDir, 'events.json');

class Queue {
  constructor() {
    this.jobs = new Map(); // id -> job
    this.events = {};      // id -> event (sent/failed)
    this.active = 0;
    this.timer = null;
  }

  _ensureDir() {
    fs.mkdirSync(config.dataDir, { recursive: true });
  }

  _load() {
    this._ensureDir();
    try {
      if (fs.existsSync(QUEUE_FILE)) {
        const raw = JSON.parse(fs.readFileSync(QUEUE_FILE, 'utf8'));
        for (const job of raw) {
          job.status = 'pending'; // crash recovery: requeue
          this.jobs.set(job.id, job);
        }
      }
    } catch (e) {
      console.error('[queue] load error:', e.message);
    }
    try {
      if (fs.existsSync(EVENTS_FILE)) {
        this.events = JSON.parse(fs.readFileSync(EVENTS_FILE, 'utf8'));
      }
    } catch (e) {
      this.events = {};
    }
  }

  _persist() {
    try {
      this._ensureDir();
      fs.writeFileSync(QUEUE_FILE, JSON.stringify([...this.jobs.values()]));
    } catch (e) {
      console.error('[queue] persist error:', e.message);
    }
  }

  _persistEvent(id, ev) {
    this.events[id] = ev;
    const keys = Object.keys(this.events);
    if (keys.length > 500) {
      for (const k of keys.slice(0, keys.length - 500)) delete this.events[k];
    }
    try {
      this._ensureDir();
      fs.writeFileSync(EVENTS_FILE, JSON.stringify(this.events));
    } catch (e) {
      console.error('[queue] event persist error:', e.message);
    }
  }

  enqueue({ type, to, data }) {
    const id = 'evt_' + crypto.randomBytes(6).toString('hex');
    const job = { id, type, to, data: data || {}, status: 'pending', attempts: 0, createdAt: Date.now() };
    this.jobs.set(id, job);
    this._persist();
    return job;
  }

  size() {
    return this.jobs.size;
  }

  getEvent(id) {
    return this.events[id] || null;
  }

  start() {
    this._load();
    console.log(`[queue] loaded ${this.jobs.size} pending job(s)`);
    this.timer = setInterval(() => this._process(), 250);
  }

  _process() {
    const now = Date.now();
    while (this.active < config.limits.concurrency) {
      const job = [...this.jobs.values()].find(
        j => j.status === 'pending' && (!j.nextAt || j.nextAt <= now)
      );
      if (!job) break;
      job.status = 'sending';
      this.active++;
      this._persist();
      this._send(job).finally(() => {
        this.active--;
        this.jobs.delete(job.id);
        this._persist();
        this._process();
      });
    }
  }

  async _send(job) {
    job.attempts++;
    try {
      const res = await mailer.send(job);
      this._persistEvent(job.id, {
        id: job.id, to: job.to, type: job.type, status: 'sent',
        attempts: job.attempts, providerId: res.id, updatedAt: Date.now()
      });
      console.log(`[mail] sent ${job.id} -> ${job.to} (${job.type})`);
    } catch (err) {
      if (job.attempts < config.limits.retryMax) {
        job.status = 'pending';
        job.nextAt = Date.now() + config.limits.retryBaseMs * Math.pow(2, job.attempts - 1);
        console.warn(`[mail] retry ${job.id} (attempt ${job.attempts}): ${err.message}`);
      } else {
        this._persistEvent(job.id, {
          id: job.id, to: job.to, type: job.type, status: 'failed',
          error: err.message, attempts: job.attempts, updatedAt: Date.now()
        });
        console.error(`[mail] FAILED ${job.id} -> ${job.to}: ${err.message}`);
      }
      this._persist();
    }
  }

  stop() {
    if (this.timer) clearInterval(this.timer);
    this._persist();
  }
}

module.exports = new Queue();
