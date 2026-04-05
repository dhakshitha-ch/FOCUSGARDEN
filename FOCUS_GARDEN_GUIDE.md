# 🌱 Focus Garden - Gamified Productivity App

A beautiful, minimal productivity app that gamifies focus sessions by growing plants and building streaks.

## ✨ Features

### ⏱️ Focus Timer
- 15, 25, and 50-minute preset durations
- Customizable session lengths
- Pause and reset controls
- Smooth countdown display

### 🌱 Plant Growth System
Each focus session grows your plant through stages:
- **Seed** (0 sessions)
- **Sprout** (1 session)
- **Plant** (2 sessions)
- **Flower** (3+ sessions)

### 🔥 Streak Tracking
- Daily streak counter that resets if you miss a day
- Best streak record
- Consecutive day tracking

### 🪴 Garden View
- Visual grid showing your last 42 days
- Each completed day displays a plant emoji
- See your productivity at a glance

### 🤖 AI Motivation
- Get personalized motivational messages before sessions
- Powered by Google Generative AI (optional - falls back to curated messages)
- Encouraging quotes tailored to your focus goal

## 🎨 Design Highlights

- **Dark Mode by Default** - Calming, minimal aesthetic
- **Green & Sage Color Palette** - Nature-inspired, growth-focused
- **Smooth Animations** - Subtle transitions and bouncing plant growth
- **Responsive Layout** - Works beautifully on all devices
- **Glassmorphism Cards** - Modern, elegant UI

## 💾 Data Storage

All your data is stored locally in browser localStorage:
- Session count for today
- Current streak
- Garden history (all days and session counts)
- Last active date

Data persists between sessions and never leaves your device.

## 🚀 How to Use

1. **Select Duration** - Choose 15, 25, or 50 minutes (or any custom time)
2. **Get Motivated** - Click "✨ Get Motivated" for an inspiring message
3. **Start Session** - Hit the "Start Session" button to begin
4. **Stay Focused** - The timer will count down automatically
5. **Session Complete** - When time's up, your plant grows and stats update
6. **Build Streaks** - Return daily to keep your streak alive!

## 🎯 Statistics Tracked

- **Total Sessions** - Cumulative focus sessions completed
- **Active Days** - Days with at least one session
- **Best Streak** - Longest consecutive day streak

## 📱 Mobile Responsive

- Optimized for phones, tablets, and desktops
- Touch-friendly buttons
- Readable text and clear layout on all screen sizes

## 🔌 Optional AI Integration

The app includes optional Google Generative AI integration for personalized motivational messages:

1. Get a free Google API key at [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Add `GOOGLE_API_KEY` to your environment variables
3. Enjoy AI-powered motivation!

Without an API key, the app uses curated motivational messages and works perfectly fine.

## 🏗️ Tech Stack

- **React 19** - UI framework
- **Next.js 16** - Full-stack framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **shadcn/ui** - Component library
- **Google Generative AI** - Optional motivation API

## 📝 Tips for Maximum Productivity

1. **Create a Routine** - Use Focus Garden at the same time daily
2. **Streak Motivation** - Try to maintain your streak as a challenge
3. **Incremental Growth** - Watch your garden fill up over time
4. **Consistent Sessions** - 25 minutes is proven optimal for many people
5. **Break After Sessions** - Take a 5-minute break between sessions

## 🌟 Why Gamification Works

This app leverages psychology principles:
- **Visual Progress** - See your plant grow and garden fill
- **Streak Motivation** - "Don't break the chain" effect
- **Achievement** - Celebrate milestones and improvements
- **Habit Formation** - Consistency builds discipline
- **Growth Mindset** - Watch yourself improve over time

## 📚 Future Enhancements

Potential features for later versions:
- User authentication and cloud sync
- Social features (compare gardens with friends)
- Custom plant types and themes
- Focus session history and analytics
- Pomodoro interval presets
- Notifications and reminders
- Export productivity reports

---

**Happy focusing! 🌱✨**

Remember: Consistency beats perfection. Every single session counts!
