// Har route ko try/catch me wrap karta hai.
// Trigger ke error messages (SIGNAL) seedha user ko dikhte hain.
module.exports = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (e) {
    console.error(e.message);
    let msg = e.sqlMessage || e.message;
    if (e.errno === 1062) msg = 'Ye record ya slot pehle se maujood hai';
    if (e.errno === 1452) msg = 'Galat ID di gayi hai';
    res.status(e.status || (e.sqlMessage ? 400 : 500)).json({ error: msg });
  }
};
