require('dotenv').config();
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const methodOverride = require('method-override');
const Diary = require('./models/Diary');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));

let isConnected = false;
async function connectDB() {
  if (isConnected) return;
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI 환경 변수가 설정되지 않았습니다.');
  }
  await mongoose.connect(process.env.MONGODB_URI);
  isConnected = true;
}

// Read: 일기 리스트 조회
app.get('/', async (req, res) => {
  try {
    await connectDB();
    const diaries = await Diary.find().sort({ createdAt: -1 });
    res.render('index', { diaries });
  } catch (err) {
    console.error(err);
    res.status(500).send('일기 목록을 불러오는 중 오류가 발생했습니다.');
  }
});

// Create 폼 화면
app.get('/new', (req, res) => {
  res.render('new');
});

// Create: 일기 저장
app.post('/diaries', async (req, res) => {
  try {
    await connectDB();
    await Diary.create({
      title: req.body.title,
      content: req.body.content,
      mood: req.body.mood || '평온',
    });
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.status(400).send('일기를 저장할 수 없습니다. 제목과 내용을 입력해주세요.');
  }
});

// Update 폼 화면
app.get('/diaries/:id/edit', async (req, res) => {
  try {
    await connectDB();
    const diary = await Diary.findById(req.params.id);
    if (!diary) return res.status(404).send('일기를 찾을 수 없습니다.');
    res.render('edit', { diary });
  } catch (err) {
    console.error(err);
    res.status(400).send('잘못된 요청입니다.');
  }
});

// Update: 일기 수정
app.put('/diaries/:id', async (req, res) => {
  try {
    await connectDB();
    await Diary.findByIdAndUpdate(
      req.params.id,
      {
        title: req.body.title,
        content: req.body.content,
        mood: req.body.mood || '평온',
      },
      { runValidators: true }
    );
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.status(400).send('일기 수정 중 오류가 발생했습니다.');
  }
});

// Delete: 일기 삭제
app.delete('/diaries/:id', async (req, res) => {
  try {
    await connectDB();
    await Diary.findByIdAndDelete(req.params.id);
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.status(400).send('일기 삭제 중 오류가 발생했습니다.');
  }
});

module.exports = app;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}