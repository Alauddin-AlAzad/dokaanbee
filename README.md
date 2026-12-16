# Dokanbee

ছোট ব্যবসার জন্য এক জায়গায় সোশ্যাল মিডিয়া আর অনলাইন দোকান: এক ক্লিকে Facebook Page আর Instagram-এ পোস্ট, সব মেসেজ এক ইনবক্সে, আর লোগো থেকে রঙ নিয়ে থিম-ভিত্তিক নিজের ওয়েবসাইট।

> এখন আসল ডেটাবেস (PostgreSQL) আর আসল লগইন আছে। Facebook/Instagram-এর কোড লেখা আছে, কিন্তু Meta অ্যাপের চাবি না বসানো পর্যন্ত শুধু **ডেমো পেজ** দিয়ে চলে (ডেমো পেজে পোস্ট বা উত্তর আসলে কোথাও যায় না)।

## কী কী আছে

**দোকানদারের প্যানেল** (`/dashboard`, শুধু নিজের দোকানের তথ্য দেখা যায়)

| পেজ | কী করে |
| --- | --- |
| `/dashboard` | এক নজরে: নির্ধারিত পোস্ট, উত্তর বাকি, নতুন অর্ডার, এই মাসের বিক্রি, যুক্ত পেজ |
| `/dashboard/post` | পোস্ট লেখা, কোন পেজে যাবে, ছবি, এখনই বা পরে, প্রিভিউ; সব পোস্টের অবস্থা, ব্যর্থ হলে কারণ আর "আবার চেষ্টা" |
| `/dashboard/inbox` | FB/IG মেসেজ আর কমেন্ট এক তালিকায়, ফিল্টার, উত্তর পাঠানো (কমেন্টের উত্তর কমেন্টের নিচে যায়) |
| `/dashboard/website` | দোকানের নাম, ঠিকানা, ব্যানার, লোগো থেকে রঙ, প্রকাশ করা/বন্ধ করা, প্রিভিউ |
| `/dashboard/products` | প্রোডাক্ট যোগ (ছবিসহ), স্টক আছে/নেই, মুছে ফেলা |
| `/dashboard/orders` | ওয়েবসাইট থেকে আসা ক্যাশ অন ডেলিভারি অর্ডার, অবস্থা বদলানো |
| `/dashboard/settings` | পেজ যুক্ত/সরানো, নিজের তথ্য, পাসওয়ার্ড বদল, প্ল্যান |

**দোকানের পাবলিক ওয়েবসাইট**: `/s/{ঠিকানা}` (আর `/s/{ঠিকানা}/p/{প্রোডাক্ট}`), মোবাইল-বান্ধব, দোকানের রঙে সাজানো, লগইন ছাড়াই অর্ডার। প্রকাশ না করা দোকান শুধু মালিক দেখতে পান। `ROOT_DOMAIN` দিলে `{ঠিকানা}.dokanbee.com`-এও খোলে (wildcard DNS লাগবে)।

**মূল অ্যাডমিন প্যানেল** (`/admin`, শুধু `SUPER_ADMIN`)

| পেজ | কী করে |
| --- | --- |
| `/admin` | মোট দোকান, নতুন দোকান, পোস্ট, অর্ডার, প্ল্যান অনুযায়ী হিসাব |
| `/admin/shops` | সব দোকান আর মালিক, খোঁজা, চালু/বন্ধ ফিল্টার |
| `/admin/shops/{id}` | অ্যাকাউন্ট বন্ধ/চালু (বন্ধ করলে সাথে সাথে লগ আউট), প্ল্যান বদল, ওয়েবসাইট লুকানো, ব্যবহার |
| `/admin/audit` | কোন অ্যাডমিন কখন কী বদলেছেন |

রোল দুটো: `SUPER_ADMIN` (Dokanbee-র লোক) আর `OWNER` (দোকানদার)। প্রতিটা পেজ আর প্রতিটা server action সার্ভারে রোল চেক করে (`src/server/guards.ts`), আর দোকানদারের সব কোয়েরি তার নিজের `shopId` দিয়ে বাঁধা।

## চালানোর নিয়ম (নিজের কম্পিউটারে)

দরকার: Node.js 20.9 বা নতুন (22 LTS ভালো), আর PostgreSQL 16 (Docker থাকলে নিচের কমান্ডেই হবে)।

```bash
cp .env.example .env              # তারপর .env-এ মানগুলো বসান (নিচে দেখুন)
docker compose up -d              # লোকাল PostgreSQL চালু
npm install                       # Prisma client নিজে থেকেই তৈরি হয়
npm run db:migrate                # টেবিল তৈরি
npm run db:seed                   # প্রথম সুপার অ্যাডমিন (ADMIN_EMAIL / ADMIN_PASSWORD থেকে)
npm run dev                       # http://localhost:3000
npm run worker                    # আরেকটা টার্মিনালে: সময় হলে নির্ধারিত পোস্ট পাঠায়
```

`.env`-এ অন্তত এগুলো লাগবে: `DATABASE_URL`, `APP_URL`, `TOKEN_ENCRYPTION_KEY`, `CRON_SECRET`, আর সিডের জন্য `ADMIN_EMAIL`, `ADMIN_PASSWORD` (অন্তত ১২ অক্ষর)। চাবি বানানোর কমান্ড `.env.example`-এ লেখা আছে। লোকালে চেষ্টা করার জন্য `SEED_DEMO_SHOP=1` আর `DEMO_PASSWORD` দিলে একটা ডেমো দোকানও তৈরি হয় (`demo@dokanbee.local`, `/s/rumar-sharighor`)।

সাইন-আপ করলেই নতুন দোকানদার হিসেবে ড্যাশবোর্ড খোলে। Meta চাবি না থাকলে "ডেমো পেজ দিয়ে চেষ্টা করুন" চাপুন, তারপর পোস্ট, ইনবক্সে "ডেমো মেসেজ আনুন" সব চেষ্টা করা যায়।

অন্য কমান্ড:

```bash
npm run build       # প্রোডাকশন বিল্ড
npm start           # বিল্ড করা অ্যাপ চালানো
npm run typecheck   # TypeScript চেক
npm run db:deploy   # সার্ভারে মাইগ্রেশন চালানো
```

### নির্ধারিত পোস্ট কীভাবে যায়

দুটো উপায়ের যেকোনো একটা:

1. `npm run worker` সবসময় চালু রাখা (প্রতি ৩০ সেকেন্ডে দেখে)।
2. অথবা প্রতি মিনিটে `GET /api/cron/publish` ডাকা, হেডার `Authorization: Bearer $CRON_SECRET` সহ।

একসাথে কয়েকটা worker চললেও একই পোস্ট দুবার যায় না (`FOR UPDATE SKIP LOCKED`)। worker মাঝপথে বন্ধ হলে ১০ মিনিট পরে আটকে থাকা পোস্ট আবার ধরা হয়।

## Facebook Page আর Instagram যুক্ত করা (Meta অ্যাপ বানানো)

কোড তৈরি আছে (`src/server/meta/`), শুধু Meta অ্যাপ বানিয়ে চাবি বসাতে হবে। এটা দোকানের মালিককে (আজাদ) নিজে করতে হবে, কারণ এতে Meta-র শর্তে রাজি হতে হয় আর অ্যাকাউন্ট খুলতে হয়।

1. https://developers.facebook.com এ নিজের Facebook দিয়ে Developer অ্যাকাউন্ট খুলুন।
2. **Create App** → ধরন **Business**। অ্যাপের নাম যেমন "Dokanbee"।
3. অ্যাপে এই প্রোডাক্টগুলো যোগ করুন: **Facebook Login for Business**, **Messenger**, **Instagram** (Instagram API with Facebook Login), **Webhooks**।
4. **Facebook Login → Settings**-এ *Valid OAuth Redirect URIs*-তে দিন: `{APP_URL}/api/meta/callback`।
5. **Webhooks**-এ:
   - *Page* অবজেক্টের জন্য Callback URL `{APP_URL}/api/meta/webhook`, Verify Token হিসেবে `.env`-এর `META_WEBHOOK_VERIFY_TOKEN`-এর মান। ফিল্ড: `messages`, `feed`।
   - *Instagram* অবজেক্টের জন্যও একই URL আর টোকেন। ফিল্ড: `messages`, `comments`।
6. **App settings → Basic** থেকে App ID আর App Secret নিয়ে `.env`-এ বসান:
   ```
   META_APP_ID=...
   META_APP_SECRET=...
   META_WEBHOOK_VERIFY_TOKEN=যেকোনো লম্বা র‍্যান্ডম লেখা
   META_GRAPH_VERSION=v27.0
   ```
   App Secret কখনো রিপোতে, চ্যাটে বা কাউকে পাঠাবেন না।
7. অ্যাপ যতদিন **Development** মোডে থাকে, শুধু অ্যাপের Admin/Developer/Tester-রা নিজেদের পেজ যুক্ত করতে পারেন। অন্য দোকানদারদের জন্য **App Review**-তে এই অনুমতিগুলো চাইতে হবে: `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `pages_manage_metadata`, `pages_messaging`, `pages_read_user_content`, `pages_manage_engagement`, `business_management`, `instagram_basic`, `instagram_content_publish`, `instagram_manage_messages`, `instagram_manage_comments`। সাথে **Business Verification** আর একটা Privacy Policy পেজের লিংক লাগবে।
8. Webhook আর ছবি পোস্টের জন্য `APP_URL` এমন হতে হবে যেটা ইন্টারনেট থেকে খোলা যায় (https)। লোকালে টেস্ট করতে ngrok বা Cloudflare Tunnel ব্যবহার করা যায়।

যুক্ত করার পরে যা হয়: দোকানদার সেটিংস থেকে "Facebook Page আর Instagram যুক্ত করুন" চাপেন → Facebook-এ পেজ বাছেন → ফিরে এলে প্রতিটা পেজ আর তার সাথে লিংক করা Instagram Business অ্যাকাউন্ট যুক্ত হয়। পেজের টোকেন ডেটাবেসে AES-256-GCM দিয়ে এনক্রিপ্ট করা থাকে (`TOKEN_ENCRYPTION_KEY`)।

কিছু নিয়ম মাথায় রাখুন:
- Instagram-এ পোস্ট করতে JPG ছবি লাগবে, আর ক্যাপশন ২,২০০ অক্ষরের মধ্যে।
- Messenger/IG-তে সাধারণ উত্তর দেওয়া যায় গ্রাহকের শেষ মেসেজের ২৪ ঘণ্টার মধ্যে।
- Webhook-এর প্রতিটা রিকোয়েস্ট `X-Hub-Signature-256` দিয়ে App Secret মিলিয়ে যাচাই হয়; না মিললে বাদ।

## টেক স্ট্যাক

- **Next.js 16 (App Router) + React 19 + TypeScript**: পেজ, server action আর API একই প্রজেক্টে।
- **PostgreSQL + Prisma 7** (`prisma/schema.prisma`): ইউজার, সেশন, দোকান, ছবি, যুক্ত পেজ, পোস্ট, কথোপকথন, প্রোডাক্ট, অর্ডার, অ্যাডমিন লগ।
- **লগইন**: bcrypt দিয়ে পাসওয়ার্ড হ্যাশ, র‍্যান্ডম সেশন টোকেন httpOnly কুকিতে (ডেটাবেসে শুধু তার SHA-256), ভুল চেষ্টার সীমা।
- **ছবি**: আপাতত ডেটাবেসে রাখা (৫ MB পর্যন্ত, ফাইলের ধরন বাইট দেখে যাচাই)। ব্যবহার বাড়লে S3/R2-তে সরাতে হবে।
- **সাধারণ CSS**, ডিজাইন টোকেন `src/app/globals.css`-এ। হলুদ `#F5C400`, নেভি `#1F2233`, ক্রিম `#FAF8F4`।

## ফোল্ডার

```
prisma/
  schema.prisma, migrations/     ডেটাবেসের গঠন
  seed.ts                        প্রথম সুপার অ্যাডমিন (env থেকে)
scripts/worker.ts                নির্ধারিত পোস্ট পাঠানোর worker
src/
  app/
    (auth)/                      লগ ইন / সাইন-আপ
    dashboard/                   দোকানদারের প্যানেল
    admin/                       মূল অ্যাডমিন প্যানেল
    s/[slug]/                    দোকানের পাবলিক ওয়েবসাইট আর অর্ডার ফর্ম
    api/cron/publish             নির্ধারিত পোস্ট (CRON_SECRET দিয়ে)
    api/meta/                    connect, callback, webhook
    media/[id]                   আপলোড করা ছবি
  server/
    db.ts, session.ts, guards.ts ডেটাবেস, সেশন, রোল চেক
    actions/                     সব server action (প্রতিটা নিজে রোল চেক করে)
    meta/                        Graph API: OAuth, পোস্ট, মেসেজ, webhook
    publisher.ts, inbox.ts       পোস্ট পাঠানো আর মেসেজ জমা/উত্তর
    plans.ts                     প্ল্যানের সীমা
  components/                    শেল, থিম-পিকার, সাইট প্রিভিউ, ল্যান্ডিং
  lib/                           রঙ, বাংলা সংখ্যা/টাকা/তারিখ, লেবেল
  proxy.ts                       (ঐচ্ছিক) সাবডোমেইন থেকে দোকান খোলা
```

## এখনো যা বাকি

- আসল Meta অ্যাপ দিয়ে শেষ থেকে শেষ পরীক্ষা (চাবি পেলে)।
- AI দিয়ে বাংলা ক্যাপশন আর উত্তর (এখন নমুনা লেখা)।
- পেমেন্ট/বিলিং (bKash আপাতত বাদ), ইমেইল দিয়ে পাসওয়ার্ড রিসেট।
- ছবি অবজেক্ট স্টোরেজে সরানো, রেট লিমিট Redis-এ (এখন একটা সার্ভারের মেমরিতে)।

গোপন চাবি (API key, app secret, ডেটাবেস পাসওয়ার্ড) কখনো রিপোতে রাখবেন না। নামগুলো `.env.example`-এ আছে; আসল মান `.env`-এ রাখুন (এটা `.gitignore`-এ আছে)।
