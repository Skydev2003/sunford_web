# Deploy บน Vercel

คู่มือนี้ใช้ตั้งค่า Vercel ปล่อย Production จาก `Javis1` และตรวจว่าเว็บใช้ revision ที่ปล่อยแล้ว ก่อน cutover ให้ตรวจว่า Functions ใน Mumbai (`bom1` ตาม `vercel.json`) เชื่อมถึง Warehouse ได้ ดู [กติกา Warehouse และใบเสนอราคา](../spec.md#warehouse)

## ตั้งค่าครั้งแรก

1. นำการเปลี่ยนแปลงนี้เข้า GitHub แล้วเปิด [Vercel New Project](https://vercel.com/new) → Import repository `Skydev2003/sunford_web`
2. เลือก Framework Preset **Next.js**, Root Directory เป็นราก repo และ Node.js **24.x** (`package.json` กำหนดไว้แล้ว)
3. ตรวจ Install Command เป็น `npm ci --include=dev`, Build Command เป็น `npm run vercel-build` ตาม `vercel.json` ใช้ Output Directory ค่าเริ่มต้นของ Next.js และไม่ต้องตั้ง Start Command หรือ `PORT`
4. เพิ่ม Environment Variables ตามตารางด้านล่าง เลือก scope **Production** และ **Preview** ให้ตรงฐานข้อมูล ห้ามนำ `.env` เข้า Git
5. เปิด **Enable access to System Environment Variables** เพื่อให้สคริปต์อ่าน `VERCEL`, `VERCEL_ENV`, `VERCEL_GIT_COMMIT_REF` และ health check อ่าน `VERCEL_GIT_COMMIT_SHA` อย่าตั้งตัวแปรเหล่านี้เอง
6. กด Deploy แล้วตรวจ Production Branch เป็น **main** ใน Settings ของ environment Production ถ้า import จาก branch อื่นให้ตั้ง `main` และ redeploy จาก commit บน `main`
7. เปิด HTTPS URL ที่ Vercel แสดงจริง ตรวจ `/api/health` ต้องได้ `status: ok`, `environment: production` และ `revision` ตรงกับ commit 12 ตัวแรก
8. ทดสอบหน้าเว็บ แคตตาล็อก รายละเอียดสินค้า และตรวจว่า URL แอดมินเดิมตอบ 404 ตาม [UAT](uat.md)

## Environment Variables

| Variable                  | Production                                                                                              | Preview                                                            |
| ------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `QUOTATION_DATABASE_URL`  | direct/session connection ของทะเบียน ecommerce.quotation_issues ใน Warehouse                            | ทะเบียนทดสอบที่เตรียมด้วย setup เดียวกัน แยกจาก counter production |
| `NEXT_PUBLIC_SITE_URL`    | โดเมนหลักแบบ `https://...` ของบริษัทเมื่อพร้อม cutover (หากไม่ตั้งใช้ `https://sunford-web.vercel.app`) | ไม่ต้องตั้ง (ใช้ค่าเริ่มต้น `https://sunford-web.vercel.app`)      |
| `APP_ENV`                 | ไม่ต้องตั้ง; ถ้าตั้งให้เป็น `production`                                                                | ไม่ต้องตั้ง; ถ้าตั้งให้เป็น `uat`                                  |
| `NEXT_TELEMETRY_DISABLED` | `1` (เลือกตั้งได้)                                                                                      | `1` (เลือกตั้งได้)                                                 |

คัดลอกเฉพาะ value จาก environment ที่ยืนยันแล้ว ไม่ใส่ชื่อ key ซ้ำหรือเครื่องหมายคำพูดครอบ ค่า Warehouse และทะเบียนเป็น server-only แอปไม่ใช้ Supabase Auth/Storage/ฐานเดิมสำหรับข้อมูล runtime แล้ว ลบค่า DATABASE_URL/DIRECT_URL/SUPABASE_* เก่าหลังตรวจ cutover และ redeploy ให้ครบทุก target ที่ใช้งาน

`APP_ENV` ที่สคริปต์อนุมานมีผลกับ process ที่ build เท่านั้น health check จึงอ่าน `VERCEL_ENV` ที่ runtime ด้วย Production จะแสดง `production` และ Preview จะแสดง `uat`

เว็บบน `.vercel.app` และ Preview ส่ง `X-Robots-Tag: noindex` เมื่อพร้อม cutover ให้ตั้ง `NEXT_PUBLIC_SITE_URL` เป็น HTTPS ของโดเมนหลักใน Production แล้ว redeploy เพื่อให้โฮสต์นั้นเปิด index และประกาศ `/sitemap.xml` ตรวจ header และ URL ใน sitemap ก่อนส่งใน Google Search Console

Sitemap สินค้าใช้ slug แบบ lowercase kebab-case ของแค็ตตาล็อกที่ใช้เปิดหน้ารายละเอียด URL สินค้าเดิมที่ยังใช้ชื่อภาษาไทยเปิดดูได้และส่ง `noindex` จนกว่าจะมี URL หลักตามชื่อรุ่นที่ตรวจสอบแล้ว

`/sitemap.xml` ประกาศเฉพาะ URL หลักด้วย `<url><loc>…</loc></url>` และเพิ่มหน้าหมวดย่อยเมื่อมีสินค้าที่เผยแพร่ ส่วน `/robots.txt` ใช้ origin เดียวกันและระบุ `Disallow: /api/` กับ `Disallow: /warehouse-products-test` โดยเปิดข้อยกเว้นเฉพาะ URL รูปสินค้าสาธารณะใต้ `/api/products/*/image` รวม URL ที่มี `?v=`

ก่อน cutover เปิด `https://sunford-web.vercel.app/sitemap.xml` เพื่อตรวจ XML ได้จาก Production deployment ของโปรเจกต์ โดยเว้น `NEXT_PUBLIC_SITE_URL` และเปิดใช้ System Environment Variables การทดสอบนี้คง `X-Robots-Tag: noindex` ส่วน `robots.txt` จะประกาศ Sitemap เมื่อกำหนดโดเมนที่เปิด index แล้ว

เมื่อรัน Playwright บนเครื่อง `playwright.config.ts` จะโหลด `.env.local` และ `.env` ผ่าน `@next/env` ให้ตรงกับ Next.js ส่วนการรัน Playwright ทดสอบกับเว็บที่ deploy ด้วยโดเมนจริง ให้ส่ง `NEXT_PUBLIC_SITE_URL` คู่กับ `PLAYWRIGHT_BASE_URL` เช่น `PLAYWRIGHT_BASE_URL=https://<domain> NEXT_PUBLIC_SITE_URL=https://<domain> npx playwright test` เพื่อให้การตรวจ `canonical` และ Open Graph ใช้โดเมนเดียวกันกับฝั่งเซิร์ฟเวอร์

## Production และ Preview

| Target     | Branch                                | ขั้นตอน build                       |
| ---------- | ------------------------------------- | ----------------------------------- |
| Production | `main`                                | ตรวจ config → `db:deploy` → `build` |
| Preview    | feature branch และ PR ที่เปิด Preview | ตรวจ config → `build`               |

การ push ไปยัง `Javis1`, `Javis2` และ `Javis3` ปิด Preview อัตโนมัติด้วย `git.deploymentEnabled` ใน `vercel.json` ส่วน GitHub Actions ยังตรวจตาม workflow เดิม

Production ตรวจ branch และ environment ก่อนเรียก `db:deploy` เพื่อตั้งค่าทะเบียนใบเสนอราคา แล้วจึง build เว็บ ไม่มีขั้นตอน seed การ rollback deployment จะไม่ย้อนเลขที่ออกแล้ว

สำหรับ Preview ที่จะทดสอบออกเลข ให้เตรียมทะเบียนทดสอบแยกจาก Production ด้วย `npm run db:deploy` โดยตั้ง `QUOTATION_DATABASE_URL` ให้ชี้ทะเบียนทดสอบก่อนรัน เพราะ Preview build ไม่ได้เตรียมตารางให้

ทุก target ต้องตั้ง `WAREHOUSE_DATABASE_URL`, `WAREHOUSE_COMPANY_ID`, `WAREHOUSE_S3_ENDPOINT`, `WAREHOUSE_S3_BUCKET`, `WAREHOUSE_S3_REGION`, `WAREHOUSE_S3_KEY` และ `WAREHOUSE_S3_SECRET` ฝั่งเซิร์ฟเวอร์ ดู [คู่มือ Warehouse](warehouse/direct-postgres.md) เนื้อหา local มากับ build ไม่ต้องตั้งฐาน CMS

Vercel Git integration สร้าง deployment เมื่อ push ตามการตั้งค่า project โดย CI เดิมยังทำงานอยู่ แต่ไม่ได้รอ GitHub Actions ผ่านเหมือน Render โดยอัตโนมัติ หากต้องการ gate ก่อน promote ให้ตั้ง [Deployment Checks](https://vercel.com/docs/deployment-checks) ที่บัญชีรองรับ

## ปล่อย Production จาก Javis1

commit งานทั้งหมดบน `Javis1` ให้เรียบร้อย แล้วใช้คำสั่งเดียว:

```bash
git switch Javis1
bun run deploy
```

สคริปต์ทำตามลำดับนี้:

1. ตรวจว่าอยู่ branch `Javis1`, working tree สะอาด และไม่มี rebase/merge ค้าง
2. `git fetch origin` แล้ว rebase บน `origin/Javis1` และ `origin/main` ตามลำดับ เฉพาะเมื่อมี commit จาก branch นั้นที่ยังไม่อยู่ใน `HEAD`
3. เทียบ SHA กับ `origin/main` ที่เพิ่ง fetch ถ้าตรงกันจะจบทันที เพราะไม่มี revision ใหม่ให้ปล่อย
4. สำหรับ revision ใหม่ รัน lint, format check, schema validation, UAT/catalogue tests และ build ด้วย Bun พร้อมแสดงเวลาของแต่ละขั้นและเวลารวม Next.js ตรวจ TypeScript ระหว่าง build ขั้นตรวจงานปิดการเชื่อมต่อทะเบียนเขียน ส่วนสินค้ายังคงอ่าน Warehouse ผ่าน pool แบบ read-only
5. ตรวจว่าระหว่าง build ไม่มีไฟล์หรือ commit เปลี่ยน และ fetch `main` อีกครั้ง ถ้า `main` มีงานใหม่ที่ยังไม่อยู่ใน revision ที่ตรวจจะหยุด ให้รันใหม่เพื่อ rebase และตรวจอีกครั้ง หาก SHA ตรงกับ `main` แล้วให้จบ ถ้ามี revision ใหม่ สคริปต์จะ push `HEAD` ที่ตรวจแล้วเข้า `main` เพื่อให้ Vercel Git integration ปล่อย Production

ไม่มีการ force-push, auto-commit หรือ auto-stash ไม่เขียนทับ local branch `main` และไม่ rewrite remote `Javis1` หากมี rebase conflict ให้แก้ไฟล์แล้ว `git add` และ `git rebase --continue` หรือยกเลิกด้วย `git rebase --abort` จากนั้นรัน `bun run deploy` ใหม่ หากตรวจงานไม่ผ่านจะไม่ push Production หาก branch protection ปฏิเสธการ push ให้หยุดและประสานผู้ดูแล repository ห้ามข้ามขั้นตอนด้วยการ push เองหรือ deploy ผ่าน Vercel CLI

ตรวจความพร้อมโดยไม่ fetch/rebase/build/push ด้วย:

```bash
bun run deploy --check
```

ผลลัพธ์ push สำเร็จแปลว่าส่ง commit เข้า GitHub แล้ว ต้องรอ Vercel build สำเร็จและตรวจ `/api/health` ว่า revision ตรงกันก่อนถือว่าเว็บ live

เมื่อตรวจ deploy ที่ช้า ให้ใช้เวลาที่สคริปต์แสดงก่อน push และเทียบกับ Build Logs ของ revision เดียวกันบน Vercel หลัง push แยกเวลาติดตั้ง dependencies, เตรียมทะเบียน, สร้างหน้า Next.js และ upload ผล build

`format:check` ใช้ Prettier cache ตามเนื้อหาไฟล์ ไฟล์ที่เพิ่มหรือมีเนื้อหาเปลี่ยนจะถูกตรวจ เมื่อเพิ่มหรืออัปเกรด Prettier plugin ให้ล้าง cache เพราะ Prettier ไม่รวมเวอร์ชัน plugin ใน cache key

Build Command บน Vercel ยังคงเป็น `npm run vercel-build` ตาม `vercel.json` ซึ่งเรียก `scripts/vercel-build.mjs` เพื่อ validate environment, migrate ทะเบียนเอกสารเฉพาะ Production และ build อย่าเปลี่ยนเป็น `bun run deploy` เพราะคำสั่งนั้นใช้จัดการ Git ในเครื่อง

## URL ภาษาอังกฤษและขนาดชื่อไฟล์

หน้าหลักใน Navbar ใช้ `/products`, `/scales`, `/platforms`, `/software`, `/accessories`, `/pos`, `/mes`, `/solutions` และ `/service` หน้า `/platforms` อธิบายภาพรวมชุดแท่นชั่งและเชื่อมไปยัง `/platforms/structures`, `/platforms/indicators` และ `/platforms/custom-spec` ส่วน `/indicators` เดิมส่งต่อแบบ 308 รายละเอียดสินค้าแต่ละรุ่นใช้ `/products/<slug>`

บทความ เกี่ยวกับผลิตภัณฑ์ และงานรับประกันใช้ URL ใต้ `/service` คู่มือใช้ `/guides` และ `/guides/<slug>` ส่วน ERP ใช้ `/solutions/erp` URL คู่มือเดิมส่งต่อแบบ 308 โดยแปลง `?guide=` เป็นพาธของบทและคงพารามิเตอร์อื่นไว้

หน้า `/mes` สรุปการควบคุมชุดการผลิตและสูตรการผลิต พร้อมลิงก์ไปยัง `/mes/batch-control` และ `/mes/formula-control` URL เดิมของแต่ละหัวข้อส่งต่อไปยังหน้ารายละเอียดที่ตรงกัน

เมนูเครื่องชั่งเปิด `/scales/custom-spec` สำหรับเลือกรุ่นเครื่องชั่งและอุปกรณ์เสริม เมนูแท่นชั่งเปิด `/platforms/custom-spec` สำหรับจับคู่แท่นชั่ง อินดิเคเตอร์ และอุปกรณ์เสริม URL เดิมที่ลงท้ายด้วย `/spec-builder` และ `/guides/indicator-platform-compatibility` ส่งต่อแบบ 308 ถึงหน้าจัดสเปคที่ตรงกัน

ลิงก์ในเมนูแท่นชั่งใช้ `/platforms/indicators?feature=waterproof` สำหรับคุณสมบัติหัวอ่าน และ `/platforms/structures?type=bench-top` สำหรับรูปแบบโครงสร้าง เซิร์ฟเวอร์เลือกข้อมูลตามตัวกรอง หน้าเว็บเลื่อนไปที่รายการ และ canonical ชี้ไปยัง Path ของหน้าย่อยโดยตัดพารามิเตอร์ออก ลิงก์เก่า `/platforms?feature=...` ที่รู้จักส่งต่อแบบ 308 ไปยังตัวกรองที่ตรงกัน

ลิงก์เก่าที่ระบุ `subcategory` ของเครื่องชั่ง เช่น `/products?category=scales&subcategory=scale-price` ส่งต่อแบบ 308 ไปยังหน้าหมวดย่อยโดยตรง พารามิเตอร์ที่ใช้เลือกหมวดเดิมจะถูกนำออก ส่วนพารามิเตอร์อื่น เช่น `ref` และ `feature` จะติดไปกับ URL ใหม่

หน้ารายละเอียดใช้ `/products/<ชื่อรุ่น>` รายการ Warehouse ที่ใช้ชื่อรุ่นเดียวกันเปิดหน้ารายละเอียดเดียวกัน URL ของสินค้าเดิมส่งต่อแบบ 308 พร้อม query string ส่วนรายการที่เลือกเพื่อออกใบเสนอราคาจะถูกเก็บในเบราว์เซอร์เดิม และ URL ของใบเสนอราคาจะมีเพียงค่าอ้างอิงการเลือก

URL ภายในใช้ path ภาษาอังกฤษ ลิงก์จาก URL ภาษาไทยเดิม redirect แบบ 308 ผ่าน Proxy ไปยัง URL อังกฤษ โดยรักษา query string ไว้ ข้อมูลและลิงก์ในเนื้อหาที่แสดงบนเว็บไซต์ใช้ชื่ออังกฤษโดยตรง

หาก segment ของ path ภาษาอังกฤษยาวเกิน 200 bytes ระบบยังใช้เส้นทางภายในแบบ `/_content/<sha256>` เพื่อเว้นที่สำหรับ prerender sidecars และ runtime cache เส้นทางภายในจาก URL เดิมยังอ่านเนื้อหาเดิมได้

## ย้าย URL จาก Render

1. รอ Vercel deployment พร้อมและทดสอบหน้าเว็บ/แคตตาล็อก/รูปเดิมก่อน
2. ถ้ามี custom domain ให้เพิ่มใน Vercel → Settings → Domains แล้วเปลี่ยน DNS ตามค่าที่ Vercel แสดง ตรวจ HTTPS และ `/api/health` ที่ domain จริง
3. ตรวจภาพ local/cache และภาพจาก Warehouse Spaces ที่ domain ใหม่
4. เมื่อยืนยันว่า traffic ใช้งาน Vercel แล้ว ให้ปิด auto-deploy และหยุด service เดิมบน Render ด้วยตนเอง เพื่อไม่ให้ deploy สองระบบเขียน migration ไปฐานข้อมูลพร้อมกัน URL `onrender.com` เป็นของ Render ต้องแจก URL Vercel ใหม่หากไม่ได้ใช้ custom domain

การปรับ repo นี้ยังไม่ได้สร้าง Vercel project, เปลี่ยน DNS หรือหยุด service Render จริง

## รูปเดิมและการแก้ปัญหา

- รูปอยู่ใน `public/images`/Warehouse cache และ Spaces ตาม metadata ปัจจุบัน ไม่มีหน้าหรือคำสั่งอัปโหลดรูปจากเว็บไซต์แล้ว
- Setup ทะเบียนต่อไม่ได้: ตรวจ `QUOTATION_DATABASE_URL` เป็น direct/session connection สิทธิ์ของตารางและ schema ecommerce หากพบ schema ไม่ตรงให้หยุดตรวจ ห้ามแก้ด้วย migration ของ CMS เดิม
- ออกเลขเอกสารไม่ได้: ตรวจ `QUOTATION_DATABASE_URL` และ ecommerce.quotation_issues ในฐานที่ถูกต้อง ไม่มีการ fallback ไป Supabase เดิม
- Build แจ้ง branch/config: ตรวจ Production Branch, scope ของ `APP_ENV` และ System Environment Variables อย่าใส่ `APP_ENV=production` ครอบทุก target
- `/api/health` ได้ 503: ตรวจ runtime `WAREHOUSE_DATABASE_URL` และการเชื่อมต่อ Warehouse; ไม่เผย credentials ใน log

อ้างอิง: [Vercel configuration](https://vercel.com/docs/project-configuration/vercel-json), [System environment variables](https://vercel.com/docs/environment-variables/system-environment-variables), [Node.js versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions), [Function limits](https://vercel.com/docs/functions/limitations)
