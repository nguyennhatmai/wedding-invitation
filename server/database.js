export async function saveRSVP(env, response) {
 if (!env.DB) throw new Error('RSVP storage unavailable');
 return env.DB.prepare('INSERT INTO rsvps (id, name, attendance, guests, created_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING').bind(response.id, response.name, response.attendance, response.guests, new Date().toISOString()).run();
}
