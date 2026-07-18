export function healthCheck(req, res) {
  res.json({
    status: 'ok',
    service: 'OneMind AI Backend',
    version: '1.0.0',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
}
