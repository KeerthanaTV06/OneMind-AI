import { Chat } from '../models/index.js';

export async function getChatHistory(req, res) {
  try {
    const messages = await Chat.find().sort({ createdAt: -1 }).limit(50);
    return res.json({ messages });
  } catch (error) {
    console.error('[CHAT] Get history error:', error);
    return res.status(500).json({ error: 'Failed to fetch chat history.' });
  }
}

export async function saveChatMessage(req, res) {
  try {
    const { role, content, language } = req.body;
    if (!role || !content) {
      return res.status(400).json({ error: 'Fields "role" and "content" are required.' });
    }
    const message = await Chat.create({
      role,
      content,
      language: language || 'en',
      userId: req.user?.id,
    });
    return res.status(201).json({ message });
  } catch (error) {
    console.error('[CHAT] Save message error:', error);
    return res.status(500).json({ error: 'Failed to save chat message.' });
  }
}
