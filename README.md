# Who Said That?

**Who Said That?** is a multiplayer social party game where friends compete to identify who liked a video or sent a particular message. The game turns your group's social-media activity and conversations into an interactive guessing experience.

The goal is simple: recognize your friends' digital footprints, make your guesses, and see who knows the group best.

> 🚧 **Status: In Development**

## 🎮 Game Modes

Who Said That? is built around two separate game modes:

### Who Liked?
Players are shown a video from another participant's approved TikTok liked or reposted content. Everyone independently guesses who interacted with the video.

### Who Said That?
Players are shown an approved message sent by one of the participants. Everyone guesses who originally sent it.

## ✨ Planned Features

- **Multiplayer Rooms:** Create private game rooms and invite friends using a room code or invitation link.
- **Real-Time Gameplay:** Synchronize questions, guesses, timers, and answer reveals across players.
- **Content Approval:** Participants control which videos and messages are eligible to appear during games.
- **Independent Guessing:** Every player submits their own answer from their device.
- **Scoring System:** Earn points for correct guesses and compete for the top position on the leaderboard.
- **Game Results:** View final scores and performance statistics after each game.
- **Cross-Platform Experience:** Play through a responsive website, with a mobile application planned.

## 🛠️ Technology Stack

The planned technology stack includes:

| Technology | Purpose |
|---|---|
| TypeScript | Main programming language |
| Next.js | Web application framework |
| React | User interface |
| Tailwind CSS | Styling |
| Supabase | Backend infrastructure |
| PostgreSQL | Database |
| Supabase Auth | User authentication |
| Supabase Realtime | Multiplayer synchronization |
| Zustand | Client-side state management |
| TanStack Query | Server-state management |
| Zod | Data validation |
| Vitest | Unit testing |
| Playwright | End-to-end testing |
| Git & GitHub | Version control and collaboration |

React Native and Expo are planned for the future mobile application.

## 🏗️ Project Architecture

The project is intended to use a modular structure that separates the web application, shared game logic, validation, and backend functionality.

```text
WhoSaidThat/
├── apps/
│   └── web/                 # Next.js web application
├── packages/
│   ├── game-engine/         # Core game logic
│   ├── shared-types/        # Shared TypeScript types
│   └── validation/          # Shared validation schemas
├── supabase/
│   ├── migrations/          # Database migrations
│   └── functions/           # Server-side functions
├── docs/                    # Project documentation
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

*The structure will evolve as development progresses.*

## 🔒 Privacy & Security

Because the application may handle personal social-media activity and private messages, privacy is a core design consideration.

Planned safeguards include:

- Participants maintain control over their own imported content.
- Content must be explicitly approved before being used in a game.
- Unapproved content remains private to its owner.
- Sensitive credentials and API tokens are never exposed to the client.
- Participants can exclude content and revoke participation.
- Game rooms are private and accessible only to invited participants.

## 🚀 Development Roadmap

- [ ] Project initialization and configuration
- [ ] Core application UI and navigation
- [ ] User authentication and profiles
- [ ] Friends and invitation system
- [ ] Content management and approval
- [ ] Multiplayer lobby and room system
- [ ] Core game engine
- [ ] Who Liked? game mode
- [ ] Who Said That? game mode
- [ ] Real-time synchronization and scoring
- [ ] Social-media integrations
- [ ] Testing and deployment
- [ ] Mobile application

## 💻 Getting Started

Local setup instructions will be added as the initial application structure and development environment are implemented.

### Prerequisites

- Node.js (LTS recommended)
- pnpm
- Git
- A Supabase project

## 📌 Project Goals

Who Said That? aims to combine social interaction, friendly competition, and personalized content into a party game that is fun to play with friends.

Beyond the game itself, this project explores full-stack development, real-time multiplayer systems, database architecture, authentication, third-party integrations, and privacy-conscious application design.

---

**Who Said That?**  
*You know your friends. But do you know their likes and messages?*

---

Copyright © 2026 Who Said That? All rights reserved.

This repository is publicly available for viewing and evaluation. No license is granted for reproduction, redistribution, modification, or commercial use without prior written permission.