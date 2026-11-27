
const db = require('../config/db');
const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

const generateDailyPlan = async (req, res) => {
  try {
    const { startTime, endTime } = req.body;

    // Validate time
    if (!startTime || !endTime) {
      return res.status(400).json({
        success: false,
        message: 'Start time and end time are required'
      });
    }

    if (
      !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(startTime) ||
      !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(endTime) ||
      startTime >= endTime
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid time range'
      });
    }

    // Fetch user's pending tasks
    const [tasks] = await db.execute(
      `SELECT task_id AS id, title, description,
              priority, status, deadline
       FROM tasks
       WHERE user_id = ?
       AND status IN ('Pending', 'In Progress')
       ORDER BY deadline ASC`,
      [req.user.id]
    );

    if (tasks.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No pending tasks available for planning',
        data: {
          plan: [],
          summary: 'You have no pending tasks. Enjoy your free time!'
        }
      });
    }

    // Short and optimized AI prompt
    const prompt = `
Create an efficient daily schedule for these pending tasks.

Available time: ${startTime} to ${endTime}

Tasks:
${JSON.stringify(tasks)}

Rules:
- Prioritize high priority tasks.
- Consider deadlines.
- Schedule only within available time.
- Assign realistic durations.
- Include short breaks where possible.
- Never invent or repeat tasks.
- Return JSON only.

Required format:
{
  "plan": [
    {
      "taskId": 1,
      "title": "Task title",
      "startTime": "09:00",
      "endTime": "10:00",
      "duration": 60,
      "reason": "Reason"
    }
  ],
  "summary": "Short summary"
}
`;

    // Single AI request to reduce waiting time
    console.log('Generating AI Daily Plan...');

    const start = Date.now();

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.4,
        maxOutputTokens: 1500
      }
    });

    const result = JSON.parse(response.text);

    console.log(
      `AI Plan generated in ${Date.now() - start} ms`
    );

    // Validate response structure
    if (!result || !Array.isArray(result.plan)) {
      throw new Error('Invalid AI plan response');
    }

    return res.status(200).json({
      success: true,
      message: 'Daily plan generated successfully',
      data: result
    });

  } catch (error) {
    console.error('AI Planner Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to generate daily plan',
      error: error.message
    });
  }
};

module.exports = {
  generateDailyPlan
};
