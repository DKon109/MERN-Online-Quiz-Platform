require('dotenv').config();

const express = require('express');

const app = express();

// テスト用エンドポイント
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Server is alive' });
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
