import { broadcastIncidentAlert } from '../socket/socket.js';
import { Incident, Notification } from '../models/index.js';

export async function getIncidents(req, res) {
  try {
    const incidents = await Incident.find().sort({ createdAt: -1 });
    return res.json({ incidents });
  } catch (error) {
    console.error('[INCIDENT] Get incidents error:', error);
    return res.status(500).json({ error: 'Failed to fetch incidents.' });
  }
}

export async function createIncident(req, res) {
  try {
    const { type, description, location, severity } = req.body;
    if (!type || !description || !location || !severity) {
      return res.status(400).json({ error: 'Fields "type", "description", "location", and "severity" are all required.' });
    }
    const incident = await Incident.create({
      type,
      description,
      location,
      severity,
      reportedBy: req.user?.id,
    });

    await Notification.create({
      type: 'alert',
      message: `New incident reported: ${incident.type} at ${incident.location}`,
      severity: incident.severity,
      targetRole: 'staff',
    });
    broadcastIncidentAlert({
      id: incident._id,
      type: incident.type,
      location: incident.location,
      severity: incident.severity,
      status: incident.status,
      createdAt: incident.createdAt,
    });

    return res.status(201).json({ incident });
  } catch (error) {
    console.error('[INCIDENT] Create incident error:', error);
    return res.status(500).json({ error: 'Failed to create incident.' });
  }
}
