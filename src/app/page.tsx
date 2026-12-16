import Link from "next/link";
import { Logo } from "@/components/Logo";
import { PlatformGlyph, type GlyphKey } from "@/components/PlatformGlyph";
import { Bee, Check } from "@/components/Sprite";
import { AppMock } from "@/components/landing/AppMock";
import { LandingNav } from "@/components/landing/LandingNav";
import { WebsiteDemo } from "@/components/landing/WebsiteDemo";
import "./landing.css";

const tileRows: GlyphKey[][] = [
  ["ig", "x", "fb", "pi", "tt", "yt", "sh", "li", "wa", "ms", "gm", "fb", "ig", "tt"],
  ["ms", "wa", "sh", "yt", "li", "fb", "ig", "x", "tt", "pi", "gm", "yt", "wa", "ms"],
];

const featureIcons = {
  send: <path d="M4 12l16-8-6 16-3-7z" />,
  chat: <path d="M4 5h16v11H9l-5 4z" />,
  shop: <path d="M4 9l2-5h12l2 5M5 9v11h14V9M9 20v-6h6v6" />,
  spark: <path d="M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3" />,
  cal: (<><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" /></>),
  chart: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
};

const features: [keyof typeof featureIcons, string, string][] = [
  ["send", "এক ক্লিকে সব পেজে", "একটা পোস্ট লিখে Facebook Page আর Instagram-এ একসাথে পাঠান, প্রতিটার জন্য আলাদা করে সাজিয়েও নিতে পারেন।"],
  ["chat", "সব মেসেজ এক ইনবক্সে", "Messenger, Instagram DM আর কমেন্ট এক তালিকায়। কে উত্তর পায়নি, এক নজরে দেখুন।"],
  ["shop", "থিম বেছে দোকান", "কোড ছাড়াই নিজের অনলাইন দোকান। থিম বাছুন, ছবি আর দাম দিন, লিংক শেয়ার করুন।"],
  ["spark", "বাংলায় AI সহকারী", "ক্যাপশন, হ্যাশট্যাগ আর কাস্টমারের উত্তর লিখে দেয় AI। পাঠানোর আগে আপনি দেখে নেন।"],
  ["cal", "পোস্টের ক্যালেন্ডার", "সপ্তাহের পোস্ট আগেই সাজিয়ে রাখুন। ঈদ, পহেলা বৈশাখের অফার সময়মতো যাবে।"],
  ["chart", "কোন পোস্ট চলছে", "কোন পোস্টে বেশি সাড়া, কোন প্রোডাক্টে বেশি প্রশ্ন, সহজ রিপোর্টে দেখুন।"],
];

const plans: { name: string; for: string; items: string[]; pick?: boolean }[] = [
  { name: "শুরু", for: "নতুন পেজের জন্য", items: ["১টা Facebook Page + ১টা Instagram", "মাসে সীমিত পোস্ট", "এক ইনবক্স"] },
  { name: "দোকান", for: "বেশিরভাগ দোকানের জন্য", items: ["৩টা পেজ পর্যন্ত", "আনলিমিটেড পোস্ট", "বাংলায় AI ক্যাপশন ও উত্তর", "থিম-ভিত্তিক দোকান"], pick: true },
  { name: "বড় ব্যবসা", for: "একাধিক ব্র্যান্ড বা টিম", items: ["অনেক পেজ ও ব্র্যান্ড", "টিমের সদস্য যুক্ত করা", "রিপোর্ট ও নিজস্ব ডোমেইন"] },
];

const faqs: [string, string][] = [
  ["Dokanbee আসলে কী?", "ছোট ব্যবসার জন্য একটা অ্যাপ, যেখানে এক ক্লিকে সব পেজে পোস্ট দেওয়া, সব মেসেজ এক জায়গায় দেখা আর নিজের অনলাইন দোকান বানানো যায়।"],
  ["কোন কোন প্ল্যাটফর্মে কাজ করে?", "শুরুতে Facebook Page আর Instagram। পরে আরও প্ল্যাটফর্ম যুক্ত হবে।"],
  ["ওয়েবসাইট বানাতে কোড জানতে হবে?", "না। থিম বেছে নিন, প্রোডাক্টের ছবি আর দাম দিন, দোকান তৈরি।"],
  ["AI কি নিজে নিজে কাস্টমারকে উত্তর পাঠিয়ে দেয়?", "না। AI উত্তর সাজিয়ে দেয়, পাঠানোর আগে আপনি দেখে নেন।"],
  ["ফোন থেকে চালানো যাবে?", "হ্যাঁ, Dokanbee মোবাইলের ব্রাউজারেই ঠিকমতো চলবে এমনভাবে বানানো হচ্ছে।"],
];

const websitePoints: [string, string][] = [
  ["রেডি থিম:", "দোকানের ধরন অনুযায়ী থিম, রঙ এক ক্লিকে বদলান।"],
  ["প্রোডাক্ট পেজ:", "ছবি, দাম, সাইজ আর স্টক এক জায়গায়।"],
  ["পোস্টের সাথে যুক্ত:", "প্রোডাক্টের লিংক সরাসরি Facebook আর Instagram পোস্টে।"],
  ["নিজের ঠিকানা:", "ফ্রি dokanbee ঠিকানা, পরে চাইলে নিজের ডোমেইন।"],
];

export default function Home() {
  return (
    <div className="lp">
      <LandingNav />

      <main id="top">
        <section className="hero">
          <svg className="path p1" viewBox="0 0 300 260" aria-hidden="true">
            <path d="M-10 20c70 0 90 50 80 90s-60 40-40 0 90-20 120 30 50 90 110 90" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="6 6" />
            <use href="#bee" x="250" y="210" width="34" height="34" />
          </svg>
          <svg className="path p2" viewBox="0 0 120 220" aria-hidden="true">
            <path d="M70 0c-10 40-40 50-40 80s40 30 60 60 10 50 20 60" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="5 5" />
            <use href="#bee" x="88" y="186" width="28" height="28" />
          </svg>
          <div className="wrap">
            <div className="rate">
              <Bee size={18} />
              ৪.৮/৫ <span className="stars" aria-label="৫ এর মধ্যে ৫ তারা">★★★★★</span> <small>(নমুনা)</small>
            </div>
            <h1>এক ক্লিকে সব পেজে পোস্ট, এক জায়গায় সব মেসেজ</h1>
            <p className="lead">একবার লিখুন, Facebook আর Instagram-এ একসাথে পোস্ট দিন। সব কাস্টমারের মেসেজের উত্তর দিন এক অ্যাপ থেকে।</p>
            <Link className="btn cta1" href="/signup">ফ্রি শুরু করুন</Link>
            <div className="note">ফ্রি শুরু, কোনো কার্ড লাগবে না।</div>
          </div>
          <div className="tiles" aria-label="যেসব প্ল্যাটফর্মের সাথে কাজ করবে">
            {tileRows.map((row, r) => (
              <div className="trow" key={r}>
                {row.map((k, i) => (
                  <span className="tile" key={i}><PlatformGlyph k={k} /></span>
                ))}
              </div>
            ))}
          </div>
        </section>

        <section className="dark" id="features">
          <div className="wrap center">
            <div className="bar" />
            <h2>পোস্ট আর মেসেজ, এক অ্যাপে</h2>
            <p className="sub">প্রতিটা পেজে আলাদা করে ঢোকা আর প্রতিটা ইনবক্স আলাদা করে দেখার দিন শেষ।</p>
            <div className="frame">
              <AppMock />
            </div>
            <p className="sample">নাম, মেসেজ আর দাম সব নমুনা।</p>
          </div>
        </section>

        <div className="strip">
          <div className="wrap">
            <b>কম সময়ে পোস্ট। কোনো মেসেজ মিস না। বিক্রি বাড়ুক।</b>
            <ul>
              {["বাংলায় AI ক্যাপশন", "মোবাইলেই সব চলে", "কোড ছাড়াই দোকান"].map((t) => (
                <li key={t}><Check size={18} color="var(--y)" />{t}</li>
              ))}
            </ul>
          </div>
        </div>

        <section className="sec web" id="website">
          <WebsiteDemo
            intro={
              <>
                <div className="bar" />
                <h2>নিজের ওয়েবসাইট, কোড ছাড়াই</h2>
                <p className="sub">থিম বাছুন, প্রোডাক্টের ছবি আর দাম দিন। কয়েক মিনিটে আপনার দোকানের নিজের ওয়েবসাইট তৈরি, ফোনেও সুন্দর দেখায়।</p>
                <ul className="wlist">
                  {websitePoints.map(([b, t]) => (
                    <li key={b}><Check size={22} /><span><b>{b}</b> {t}</span></li>
                  ))}
                </ul>
              </>
            }
          />
          <div className="wrap"><p className="sample" style={{ color: "var(--mut)" }}>দোকানের নাম আর দাম নমুনা।</p></div>
        </section>

        <section className="sec flat">
          <div className="wrap center">
            <div className="bar" />
            <h2>দোকান চালাতে যা যা লাগে</h2>
            <p className="sub">পোস্ট লেখা থেকে অর্ডার নেওয়া পর্যন্ত, প্রতিটা ধাপ সহজ করে দেয় Dokanbee।</p>
            <div className="grid">
              {features.map(([k, t, d]) => (
                <div className="f" key={t}>
                  <div className="ic">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      {featureIcons[k]}
                    </svg>
                  </div>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="sec flat" id="how">
          <div className="wrap split">
            <div>
              <div className="bar" />
              <h2>১০ মিনিটে শুরু</h2>
              <ol className="steps">
                <li><b>১</b><div><h3>পেজ যুক্ত করুন</h3><p>Facebook Page আর Instagram একবার কানেক্ট করলেই হলো।</p></div></li>
                <li><b>২</b><div><h3>পোস্ট লিখুন একবার</h3><p>বাংলায় বা ইংরেজিতে লিখুন, AI সুন্দর করে দেবে, সময় বেছে নিন।</p></div></li>
                <li><b>৩</b><div><h3>দোকান খুলুন</h3><p>থিম বাছুন, প্রোডাক্ট তুলুন, লিংকটা পোস্টে দিয়ে দিন।</p></div></li>
              </ol>
              <Link className="btn" href="/signup">ফ্রি শুরু করুন</Link>
            </div>
            <div className="beeart" aria-hidden="true">
              <svg viewBox="0 0 420 320" width="100%" style={{ maxWidth: 440 }}>
                <rect x="40" y="110" width="250" height="170" rx="18" fill="#fff" stroke="#1F2233" strokeWidth="3" />
                <path d="M30 110h270l-16-46H46z" fill="#F5C400" stroke="#1F2233" strokeWidth="3" strokeLinejoin="round" />
                <path d="M30 110c0 18 34 18 34 0 0 18 34 18 34 0 0 18 34 18 34 0 0 18 34 18 34 0 0 18 34 18 34 0 0 18 34 18 34 0 0 18 34 18 34 0" fill="#fff" stroke="#1F2233" strokeWidth="3" />
                <rect x="70" y="170" width="80" height="110" rx="8" fill="#FDF4D3" stroke="#1F2233" strokeWidth="3" />
                <rect x="175" y="165" width="85" height="60" rx="8" fill="#F4A6C8" stroke="#1F2233" strokeWidth="3" />
                <text x="165" y="94" textAnchor="middle" fontFamily="Open Sans,sans-serif" fontWeight="800" fontSize="22" fill="#1F2233">dokanbee</text>
                <path d="M300 70c40-30 80-10 70 30s-50 30-30 60" fill="none" stroke="#1F2233" strokeWidth="2" strokeDasharray="6 6" />
                <use href="#bee" x="318" y="150" width="70" height="70" />
                <rect x="320" y="40" width="70" height="44" rx="12" fill="#fff" stroke="#1F2233" strokeWidth="3" />
                <path d="M340 62l8 8 16-16" fill="none" stroke="#2bb673" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        </section>

        <section className="sec plansec" id="plans">
          <div className="wrap center">
            <div className="bar" />
            <h2>ব্যবসার মাপে প্ল্যান</h2>
            <p className="sub">ছোট থেকে শুরু করুন, ব্যবসা বাড়লে প্ল্যান বাড়ান। দাম এখনো ঠিক হচ্ছে।</p>
            <div className="plans">
              {plans.map((p) => (
                <div className={p.pick ? "plan pick" : "plan"} key={p.name}>
                  {p.pick && <span className="flag">★ বেশিরভাগ দোকানের পছন্দ ★</span>}
                  <div className="hd"><h3>{p.name}</h3><div className="for">{p.for}</div></div>
                  <div className="price">দাম শীঘ্রই</div>
                  <ul>
                    {p.items.map((x) => (
                      <li key={x}><Check color="#2bb673" />{x}</li>
                    ))}
                  </ul>
                  <Link className={p.pick ? "btn" : "btn ghost"} href="/signup">ফ্রি শুরু করুন</Link>
                  <div className="tiny">কোনো কার্ড লাগবে না</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="sec" id="faq">
          <div className="wrap center">
            <div className="bar" />
            <h2>আপনার প্রশ্ন, আমাদের উত্তর</h2>
            <div className="faq">
              {faqs.map(([q, a]) => (
                <details key={q}><summary>{q}</summary><p>{a}</p></details>
              ))}
            </div>
          </div>
        </section>

        <section className="cta" id="join">
          <div className="wrap">
            <Bee size={64} />
            <h2>আজই আপনার দোকানে একটা মৌমাছি রাখুন</h2>
            <p>পোস্ট, মেসেজ আর দোকান, সব সামলাবে Dokanbee। আপনি মন দিন বিক্রিতে।</p>
            <Link className="btn" href="/signup">ফ্রি শুরু করুন</Link>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <div className="fcols">
            <div>
              <Logo href="#top" size={34} />
              <p style={{ margin: "14px 0 0", maxWidth: 280 }}>ছোট ব্যবসার সোশ্যাল মিডিয়া আর অনলাইন দোকান, এক জায়গায়।</p>
            </div>
            <div><h4>প্রোডাক্ট</h4><ul><li><a href="#features">এক ক্লিকে পোস্ট</a></li><li><a href="#features">এক ইনবক্স</a></li><li><a href="#website">ওয়েবসাইট বিল্ডার</a></li></ul></div>
            <div><h4>কোম্পানি</h4><ul><li><a href="#top">আমাদের কথা</a></li><li><a href="#top">যোগাযোগ</a></li></ul></div>
            <div><h4>সাহায্য</h4><ul><li><a href="#faq">প্রশ্নোত্তর</a></li><li><a href="#plans">প্ল্যান</a></li><li><Link href="/login">লগ ইন</Link></li></ul></div>
          </div>
          <div className="legal"><span>© ২০২৬ Dokanbee</span><span className="sample" style={{ marginTop: 0 }}>এটা একটা নমুনা পেজ, এখনো চালু হয়নি।</span></div>
        </div>
      </footer>
    </div>
  );
}
