<a href="https://github.com/strahinjazoranovic/MetaLoad">
 <img width="1024" alt="MetaLoad" src="public/images/landingPage.png">
</a>

A loadout-sharing platform designed to make creating and sharing Call of Duty loadouts easier. Users can browse available loadouts or create their own, all powered by a PostgreSQL database and built with a modern React/Next.js stack.

## Description

MetaLoad is a dedicated platform for Call of Duty players to seamlessly create, share, and discover weapon loadouts. Whether you're looking for the ultimate setup for Warzone or want to share your own optimized build, MetaLoad provides an intuitive interface to manage your gear.

## Features

*   **Loadout Creation**: Build and save your custom loadouts by selecting weapons, attachments, and sharing your in-game username.
*   **Admin Functionality**: Admins can manage the database by adding new guns and attachments, ensuring the platform stays up-to-date.
*   **Loadout Discovery**: Browse and view a wide range of loadouts created by the community.
*   **Database Integration**: All data, including guns, attachments, and loadouts, is persistently stored in a PostgreSQL database.
*   **User-Friendly Interface**: A clean and responsive UI crafted with React and Next.js, styled using Tailwind CSS and DaisyUI.

## Tech Stack

*   **Frontend**: React, Next.js
*   **Backend**: Next.js API Routes (Node.js environment)
*   **Language**: TypeScript
*   **Styling**: Tailwind CSS, DaisyUI, CSS
*   **Database**: PostgreSQL

## Project Structure

```text
MetaLoad/
├── .env.example
├── .eslintrc.json
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── public/
│   ├── images/
│   └── uploads/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── login/route.ts
│   │   │   │   ├── logout/route.ts
│   │   │   │   ├── register/route.ts
│   │   │   │   └── session/route.ts
│   │   │   ├── create/
│   │   │   │   ├── attachment/route.ts
│   │   │   │   ├── gun/route.ts
│   │   │   │   └── loadout/route.ts
│   │   │   ├── delete/
│   │   │   │   ├── attachments/route.ts
│   │   │   │   ├── guns/route.ts
│   │   │   │   └── loadouts/route.ts
│   │   │   ├── fetch/
│   │   │   │   ├── attachments/
│   │   │   │   │   └── route.ts
│   │   │   │   ├── games/route.ts
│   │   │   │   ├── guns/route.ts
│   │   │   │   ├── loadouts/route.ts
│   │   │   │   └── tiers/route.ts
│   │   │   └── update/
│   │   │       ├── attachments/route.ts
│   │   │       ├── guns/route.ts
│   │   │       └── loadouts/route.ts
│   │   ├── auth/
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── components/
│   │   │   ├── checks/
│   │   │   ├── ui/
│   │   │   │   ├── admin/
│   │   │   │   ├── cards/
│   │   │   │   ├── modals/
│   │   │   │   └── table/
│   │   │   │   └── user/
│   │   │   └── layout.tsx
│   │   ├── create/
│   │   │   └── page.tsx
│   │   ├── dashboard/
│   │   │   ├── create/
│   │   │   │   ├── attachments/page.tsx
│   │   │   │   ├── guns/page.tsx
│   │   │   │   └── page.tsx
│   │   │   └── manage/
│   │   │       ├── attachments/page.tsx
│   │   │       ├── guns/page.tsx
│   │   │       ├── loadouts/page.tsx
│   │   │       └── page.tsx
│   │   ├── loadouts/page.tsx
│   │   ├── profile/[userId]/page.tsx
│   │   ├── ui/
│   │   │   ├── button.tsx
│   │   │   ├── globals.css
│   │   │   └── navbar.tsx
│   │   ├── layout.tsx
│   │   └── page.tsx
│   └── next-env.d.ts
├── tsconfig.json
└── README.md
```

© **[MetaLoad](https://github.com/strahinjazoranovic/MetaLoad)** | Developed by [strahinjazoranovic](https://github.com/strahinjazoranovic)