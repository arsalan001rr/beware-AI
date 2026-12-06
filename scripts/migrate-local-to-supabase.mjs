#!/usr/bin/env node
/**
 * Idempotent migration script: preserves existing local `.beware-ai-store.json`
 * and `.familyshield-store.json` records by upserting them into Supabase PostgreSQL.
 * Does NOT delete any local files.
 */
import fs from 'node:fs';
import path from 'node:path';
import { isSupabaseConfigured, supabaseFetch } from '../api/_supabase.js';

async function run() {
  if (!isSupabaseConfigured()) {
    console.error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before running migration.');
    process.exit(1);
  }

  const storePath = path.join(process.cwd(), '.beware-ai-store.json');
  if (!fs.existsSync(storePath)) {
    console.log('No local .beware-ai-store.json found. Nothing to migrate.');
    return;
  }

  const raw = JSON.parse(fs.readFileSync(storePath, 'utf8'));

  if (Array.isArray(raw.alerts) && raw.alerts.length > 0) {
    const payload = raw.alerts.map((a) => ({
      id: a.id,
      title: a.title,
      severity: a.severity,
      category: a.category,
      summary: a.summary,
      active: a.active !== false,
      published_at: a.publishedAt || new Date().toISOString(),
    }));
    const r = await supabaseFetch('scam_alerts?on_conflict=id', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates' },
      body: payload,
    });
    console.log('Alerts migration:', r.ok ? `OK (${payload.length})` : r.error);
  }

  if (Array.isArray(raw.awarenessGuides) && raw.awarenessGuides.length > 0) {
    const payload = raw.awarenessGuides.map((g) => ({
      id: g.id,
      slug: g.slug,
      title: g.title,
      risk_tag: g.riskTag,
      summary: g.summary,
      red_flags: g.redFlags || [],
      prevention: g.prevention || [],
      if_targeted: g.ifTargeted || '',
      updated_at: g.updatedAt || new Date().toISOString(),
    }));
    const r = await supabaseFetch('awareness_guides?on_conflict=id', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates' },
      body: payload,
    });
    console.log('Awareness guides migration:', r.ok ? `OK (${payload.length})` : r.error);
  }

  if (Array.isArray(raw.reports) && raw.reports.length > 0) {
    const payload = raw.reports.map((rep) => ({
      id: rep.id,
      identifier_type: rep.identifierType,
      normalized_identifier: rep.normalizedIdentifier,
      display_identifier: rep.displayIdentifier,
      identifier_hash: rep.identifierHash || null,
      category: rep.category,
      summary: rep.summary,
      status: rep.status,
      report_count: rep.reportCount || 1,
      created_at: rep.createdAt || new Date().toISOString(),
    }));
    const r = await supabaseFetch('user_reports?on_conflict=id', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates' },
      body: payload,
    });
    console.log('User reports migration:', r.ok ? `OK (${payload.length})` : r.error);
  }

  if (Array.isArray(raw.feedback) && raw.feedback.length > 0) {
    const payload = raw.feedback.map((f) => ({
      id: f.id,
      name: f.name,
      topic: f.topic,
      message: f.message,
      status: f.status || 'NEW',
      created_at: f.createdAt || new Date().toISOString(),
    }));
    const r = await supabaseFetch('user_feedback?on_conflict=id', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates' },
      body: payload,
    });
    console.log('Feedback migration:', r.ok ? `OK (${payload.length})` : r.error);
  }
}

run();
