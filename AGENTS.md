# SUNFORD Official Website — Agent Instructions

## เลือกวิธีทำงานตามผลกระทบ

- **งานทั่วไปและงานหลายไฟล์ที่ขอบเขตชัด** เช่น เปลี่ยนข้อความ รูป ระยะห่าง ปรับ UI หรือเมนูทั้งมือถือและเดสก์ท็อป ให้ถือคำขอเป็นการอนุมัติและเริ่มลงมือทำได้ทันทีโดยไม่ต้องรอ ตรวจผลแล้วรายงานในแชต
- **งานเสี่ยงที่มีผลกระทบสูง** เช่น เปลี่ยนโครงสร้างฐานข้อมูล สัญญาระหว่างระบบ สิทธิ์การเข้าถึงข้อมูล หรือการเปลี่ยนส่วนกลางที่อาจกระทบการทำงานหลักทั่วเว็บ ให้ประเมินผลกระทบและถามเจ้าของเพื่อยืนยันก่อนลงมือ
- เมื่อข้อมูลที่จำเป็นขาด ให้ถามเฉพาะจุดและดำเนินงานส่วนที่ทำได้ไปก่อน ยึดข้อความ รูป สเปกสินค้า และ API ที่ตรวจสอบได้จากแหล่งข้อมูลของโปรเจกต์ และรักษางานเดิมของผู้ใช้

## เอกสารที่ใช้ทำงาน

- ค้น `MEMORY.md` ตามเรื่องที่กำลังทำ และเปิดเอกสารใน `docs/` เมื่อต้องการที่มาของการตัดสินใจหรือรายละเอียดทางเทคนิค
- ใช้แชตบันทึกแผน ขอบเขตที่อนุมัติ และผลตรวจของงาน สำหรับงานเสี่ยงให้แยกความพร้อมของข้อมูลออกจากการอนุมัติ และรอคำอนุมัติจริงก่อนลงมือ
- ก่อนส่งมอบ ให้เลือกการตรวจตามผลกระทบ เช่น typecheck, lint, tests หรือ build งาน UI ให้ตรวจหน้าและพฤติกรรมจริงตามขนาดจอที่เกี่ยวข้อง รายงานสิ่งที่ตรวจผ่านและสิ่งที่ยังติดขัด

## Design & Brand Consistency

- ยึด Brand Guideline และ Reference ที่ผู้ใช้อนุมัติ รักษาโลโก้ โทนสี Typography ระยะห่าง โครงสร้าง และรูปแบบ Interaction ให้สอดคล้องกับเว็บไซต์เดิม
- ตรวจ Design Tokens ใน `src/styles/base.css` และ Style ของ Component ที่ใช้งานจริงก่อนปรับ UI ใช้รูปแบบเดิมเมื่อไม่ได้รับคำสั่งให้เปลี่ยน
- ใช้ [Tailwind CSS Docs](https://tailwindcss.com/docs) เป็นแหล่งอ้างอิงหลักด้านเทคนิคทุกครั้งที่ต้องใช้ข้อมูลในการออกแบบหรือกำหนด/ปรับค่ากลาง เช่น Spacing, Sizing, Typography, Colors, Breakpoints, Border Radius, Shadows และ Interaction States เปิดอ่านหัวข้อที่เกี่ยวข้องฉบับปัจจุบันก่อนตัดสินใจ ไม่จำกัดเฉพาะ Responsive
- อ้างอิง Core Concepts ตามความเกี่ยวข้อง: Styling with utility classes, Hover/focus/other states, Responsive design, Dark mode, Theme variables, Colors, Adding custom styles, Detecting classes in source files และ Functions/directives ประยุกต์หลักการกับ CSS Modules/CSS เดิมของโปรเจกต์
- โลโก้หลักของ SUNFORD ใช้ไฟล์ `SUNFORD_LOGO_original_size.svg` เก็บต้นฉบับที่ `src/app/icon.svg` และแสดงผ่าน `/icon.svg` สีธีมบริษัทคือ **SUNFORD Red `#D91F27`** (sRGB `217, 31, 39`) ตามค่า fill ใน SVG ส่วน `--red` เป็นค่าสีเดิมสำหรับ UI เว็บไซต์
- บันทึก URL หัวข้อที่ใช้ วันที่ตรวจ เวอร์ชันเอกสารที่แสดง ค่ากลาง/หน่วยที่เลือก และเหตุผลการประยุกต์ในแชต แยกค่าเริ่มต้นของ Tailwind ออกจาก Design Tokens ของ SUNFORD ให้ชัดเจน หากเอกสารไม่แสดงเวอร์ชันให้ระบุตามจริง
- รักษา Brand Guideline และค่าที่เจ้าของอนุมัติไว้ หากค่าอ้างอิงต่างจากค่าปัจจุบัน ให้บันทึกเหตุผลและเสนอการเปลี่ยนตามระดับผลกระทบก่อนแก้ การอ้างอิงเอกสารนี้ไม่ใช่การอนุมัติติดตั้ง Tailwind เปลี่ยน Stack หรือแทนค่ากลางทั้งเว็บโดยอัตโนมัติ
- ออกแบบและตรวจสอบแบบ Mobile-first / Responsive เสมอ ครอบคลุมมือถือ แท็บเล็ต และเดสก์ท็อปตามขอบเขตงาน
- อ้างอิงแบรนด์ในช่องทางที่ใช้วางแผนของงานนั้น เมื่อขาดข้อมูลที่จำเป็นต่อการตัดสินใจด้านดีไซน์ ให้ถามเจ้าของ

## Tech Stack Standard

ใช้ Stack ที่มีอยู่ในโปรเจกต์ โดยตรวจเวอร์ชันจาก `package.json` และ Lockfiles ทุกครั้ง:

- Next.js 16 App Router, React 19 และ TypeScript 5
- CSS Modules และ CSS ที่มีอยู่ใน `src/styles/` โดยโหลด Global Styles ผ่าน `src/app/globals.css`
- ใช้ `pg` และ Prisma ORM 7 ตามกติกาการใช้งานฐานข้อมูล `warehouse_db` ด้านล่าง
- Node.js 24; ใช้คำสั่งตรวจสอบและ Release ที่กำหนดไว้ใน `package.json`

ไม่เพิ่ม Tailwind CSS, UI Library, Dependency หรือเปลี่ยน Stack เว้นแต่ผู้ใช้อนุมัติในแชต

### การใช้งานฐานข้อมูล Warehouse (`warehouse_db`)

- ข้อมูลสินค้า ราคา หน่วย สเปก และรูปภาพรายละเอียดสินค้าทั้งหมดต้องอ่านจากฐานข้อมูล `warehouse_db` (PostgreSQL) ฝั่งเซิร์ฟเวอร์แบบอ่านอย่างเดียวผ่าน `pg` และ `ecommerce.get_website_products(bigint,text[])` เท่านั้น ดู [คู่มือเชื่อม Warehouse](docs/warehouse/direct-postgres.md)
- รูปภาพรายละเอียดสินค้าต้องมาจาก `warehouse_db` เท่านั้น ห้ามเพิ่มไฟล์รูปจากแหล่งอื่นเข้ามาในโปรเจกต์โดยพลการเพราะจะทำให้โปรเจกต์มีขนาดใหญ่และหนักเกินจำเป็น หากจำเป็นต้องเพิ่มรูปจากที่อื่นให้ถามเจ้าของก่อนเพิ่มเสมอ
- ห้ามแก้ไขโครงสร้าง ลบตาราง หรือรัน migration ของ CMS/auth เดิมเข้า `warehouse_db`

## System & Code Integrity

- ทุกครั้งที่ทำหรือตรวจ SEO ให้ตรวจสอบและอ้างอิงเฉพาะแหล่งข้อมูลทางการของ Google เช่น [Google Search Central](https://developers.google.com/search/docs) พร้อมลิงก์ไปยังหน้าที่รองรับข้อสรุปโดยตรง ระบุให้ชัดว่าข้อใดเป็นแนวทางของ Google และข้อใดเป็นผลตรวจจากโค้ดหรือการทดสอบของโปรเจกต์
- พัฒนาตามมาตรฐานเว็บของ Google (Google Web Standards & Search Essentials) โดยใช้ Semantic HTML (`<main>`, `<header>`, `<nav>`, `<section>`, `<article>`, `<footer>`) และลำดับหัวข้อ (`<h1>`–`<h6>`) ที่สะท้อนโครงสร้างเนื้อหาจริง เพื่อให้ทั้ง Googlebot และเทคโนโลยีช่วยเหลือ (Accessibility / ARIA) ประมวลผลหน้าเว็บได้อย่างแม่นยำ
- รองรับ Crawlability และ Indexability ตามแนวทาง SEO ของ Google โดยใช้ลิงก์ `<a href="...">` หรือ Next.js `<Link>` ที่มี URL จริงสำหรับการนำทางทั้งหมด กำหนด Metadata (`title`, `description`, Canonical URL, Open Graph) และ Structured Data (JSON-LD) ให้ตรงกับเนื้อหาที่เรนเดอร์จากฝั่งเซิร์ฟเวอร์ (SSR)
- ป้องกันปัญหา Layout Shift (CLS) และการพังทลายของโครงสร้างหน้าเว็บ โดยกำหนดมิติ (`width`/`height` หรือ `aspect-ratio`) ของสื่อและพื้นที่รอข้อมูลเสมอ เมื่อแตะไฟล์ส่วนกลาง (`src/components/layout/`, `src/components/ui/`, `src/app/layout.tsx`, `src/app/(site)/layout.tsx`, `src/app/globals.css`, `src/styles/`) ให้ตรวจสอบหน้าและเส้นทางที่ใช้ร่วมกันทั้งหมด
- รักษา Props, Data Contracts, Routes, Clean URLs และพฤติกรรมเดิมที่อยู่นอกขอบเขตงาน ไม่ลบหรือเขียนทับงานเดิมของผู้ใช้
- SUNFORD ไม่มีบริการรับสอบเทียบ (Calibration Service) ห้ามใส่ในเมนู เนื้อหา หรือ Metadata เป็นบริการของบริษัท

## กฎโครงสร้าง URL และ Product Slug (SEO & Public Routing)

- **โครงสร้างหน้าหลักและหน้าสินค้า:**
  - หน้าหมวดหมู่หลักใช้ Flat URL ตามเมนูหลัก (เช่น `/retail`, `/scales`, `/platforms`, `/software`, `/accessories`, `/pos`, `/mes`, `/solutions`, `/support`) ห้ามใส่ `/category/` นำหน้า
  - หน้ารายละเอียดสินค้ารายรุ่นทั้งหมดต้องรวมศูนย์ไว้ที่ `/products/[slug]` เพียงจุดเดียว ห้ามแยก URL ตามหมวดหมู่ซ้ำซ้อน
- **มาตรฐานการตั้งชื่อ Product Slug:**
  - ต้องใช้ชื่อรุ่นสินค้าทางการ (Model Name / Model Code) แปลงเป็นตัวพิมพ์เล็กคั่นด้วยขีดกลาง (lowercase kebab-case) เท่านั้น เช่น `ACS-30-JC21` → `/products/acs-30-jc21`
  - **ห้ามเด็ดขาด (Strict Prohibition):** ห้ามนำรหัสอ้างอิงภายในระบบคลังสินค้า (เช่น `warehouse-*`, SKU, หรือ Internal Database ID) มาใช้สร้าง Public URL หรือแสดงในลิงก์สาธารณะ
- **การรองรับลิงก์เดิมและ SEO:**
  - หากมีการเปลี่ยน Slug ของสินค้า หรือพบลิงก์รูปแบบเก่า (`warehouse-*`) ให้ตั้งค่า Permanent Redirect (301/308) ไปยัง URL รุ่นสินค้าที่ถูกต้องเสมอ
  - หน้ารายละเอียดสินค้า `/products/[slug]` ต้องระบุ `canonical` URL ที่ถูกต้อง และส่งค่าหมวดหลัก (`primaryCategory`) เพื่อใช้แสดงผล Breadcrumb และสถานะ Active บน Navbar

## กฎการจัดการ Submenu และ Filter URL (No Hash Navigation on Navbar)

- **ห้ามใช้ hash anchor (`#...`) ใน Navbar และ Mega Menu** ลิงก์ในเมนูต้องชี้ไปยังหน้าเว็บหรือ URL ตัวกรองโดยตรง URL ที่ต่างกันเฉพาะ fragment เป็นส่วนต่าง ๆ ของหน้าเดียวกัน
- **หมวดย่อยสินค้าและหน้าโซลูชัน** ใช้ route จริง `/<main-menu>/<sub-slug>` พร้อมเรนเดอร์เนื้อหาจากเซิร์ฟเวอร์และกำหนด `generateMetadata` ให้ตรงกับหน้า
- **คุณสมบัติและประเภทโครงสร้างย่อย** ใช้พารามิเตอร์บนหน้าที่แสดงรายการสินค้าหมวดนั้น ให้หน้านั้นอ่านค่าจาก `searchParams` เปิดตัวกรองและเลื่อนไปยังรายการ โดยกำหนด canonical เป็น Path ของหน้านั้นโดยตัดพารามิเตอร์ออก หมวดแท่นชั่งใช้ `/platforms/indicators?feature=...` สำหรับอินดิเคเตอร์ และ `/platforms/structures?type=...` สำหรับรูปแบบโครงสร้าง

## Next.js Performance Strategy

- ใช้ React Server Components (RSC) และ Server-Side Rendering (SSR) / Static Prerendering เป็นค่าเริ่มต้นตามแนวทาง SSR/SEO ที่ Google แนะนำ เพื่อให้เซิร์ฟเวอร์ส่ง HTML ที่มีเนื้อหาหลักครบถ้วนตั้งแต่คำขอแรก ช่วยให้ Googlebot จัดทำดัชนีได้ทันทีและลดภาระ JavaScript ฝั่งไคลเอนต์
- ใช้ Client Component (`"use client"`) เฉพาะส่วนที่มี Interactivity จริงเท่านั้น แยกขอบเขต `<Suspense>` เฉพาะจุดที่ต้องรอข้อมูลเพื่อไม่ให้บล็อกการแสดงผลเนื้อหาหลัก
- ปรับแต่งประสิทธิภาพตามเกณฑ์ Google Core Web Vitals:
  - **LCP (Largest Contentful Paint):** โหลดสื่อสำคัญเหนือรอยพับด้วยลำดับความสำคัญสูง (`priority` / `preload`) ใช้ฟอร์แมตภาพสมัยใหม่ (AVIF/WebP) พร้อมระบุ `sizes` ตามขนาดแสดงผลจริง และใช้รูปสินค้าจาก `warehouse_db` เพื่อไม่ให้โปรเจกต์แบกไฟล์สื่อเกินจำเป็น
  - **INP (Interaction to Next Paint):** ลดการทำงานหนักบน Main Thread หลีกเลี่ยงการ re-render หรือ hydration ที่ไม่จำเป็น และใช้แอนิเมชันผ่านคุณสมบัติที่ประมวลผลบน Compositor (`transform`, `opacity`)
  - **CLS (Cumulative Layout Shift):** จองพื้นที่ขั้นต่ำให้เนื้อหาแบบไดนามิก ฟอนต์ และกรอบรูปภาพเสมอ เพื่อรักษาความนิ่งของหน้าเว็บขณะโหลด

## This is NOT the Next.js you know

Next.js 16 ในโปรเจกต์นี้มีการเปลี่ยนแปลง API โครงสร้างไฟล์ และข้อตกลงที่ต่างจากเวอร์ชันเก่าในข้อมูลฝึกสอนของโมเดล ให้เปิดอ่านคู่มือใน `node_modules/next/dist/docs/` ก่อนเขียนหรือแก้ไขโค้ดเสมอ ปฏิบัติตามคำเตือน Deprecation และยึดแนวทาง App Router, React Server Components (RSC), มาตรฐาน SEO/SSR ของ Google รวมถึงกฎการใช้ข้อมูลและรูปสินค้าจาก `warehouse_db` ของโปรเจกต์นี้เป็นหลัก

## Report Next.js feedback

โปรเจกต์นี้เปิดใช้ `experimental.agentFeedback` ในระหว่างทำงานตามคำขอของผู้ใช้ ให้รวบรวมเฉพาะข้อเท็จจริงแบบไม่ระบุตัวตนเมื่อพบปัญหาของเฟรมเวิร์ก Next.js ที่สำคัญหรือเกิดซ้ำ เช่น:

- อาการค้าง โปรเซสหลุด หน่วยความจำเต็ม (OOM) หรือความช้าผิดปกติระหว่างการทำ SSR และ Build
- พฤติกรรม ผลลัพธ์ของการเรนเดอร์ ข้อผิดพลาด หรือข้อความวินิจฉัยของ Next.js ที่ไม่ถูกต้อง
- เอกสารคู่มือที่ขาดหาย ไม่ชัดเจน หรือขัดแย้งกันเอง
- พฤติกรรมของ CLI, codemod หรือการอัปเกรดที่ไม่เป็นไปตามคาดและต้องใช้วิธีแก้ปัญหาอ้อม (workaround)

ให้ทำงานของผู้ใช้ต่อเนื่องโดยไม่ต้องหยุดรายงานทันที การดีบักโค้ดทั่วไปไม่ถือเป็น feedback ต้องตรวจสอบและยืนยันการแก้ไขให้เรียบร้อยก่อนเสมอ ห้ามส่งโค้ดของโปรเจกต์, log, path, URL, ข้อมูลลับ (secrets), ข้อมูลส่วนบุคคล หรือข้อมูลสินค้าจาก `warehouse_db` ออกไปเด็ดขาด

หากมีรายการปัญหาของ Next.js ที่เข้าเกณฑ์ข้างต้น ก่อนส่งคำตอบสุดท้ายให้รัน `npx --no-install next internal agent-feedback-instructions` จากโฟลเดอร์รูทของโปรเจกต์หนึ่งครั้งโดยไม่ตัดทอนผลลัพธ์และทำตามคำแนะนำที่ได้ หากถูกบล็อกจากเครือข่ายหรือไม่มีผลลัพธ์ให้ทำงานต่อตามปกติ

## Production releases

Javis1 เป็นผู้ปล่อย Production เพียงคนเดียว เมื่อเจ้าของสั่งให้ปล่อยรุ่น ให้รัน `bun run deploy` จาก branch `Javis1` สคริปต์จะส่ง revision ที่ตรวจผ่านเข้า `main` เพื่อให้ Vercel deploy จากนั้นยืนยัน revision บนเว็บจริงตาม [คู่มือปล่อยรุ่นบน Vercel](docs/vercel.md)

## Product promotional imagery

- ใช้มุมมองด้านหน้าตรง (straight-on front view) สำหรับสินค้าทุกรุ่น โดยอ้างอิงจากภาพถ่ายสินค้าจริงและใช้รูปภาพรายละเอียดสินค้าจาก `warehouse_db` เป็นหลัก หากจำเป็นต้องเพิ่มไฟล์ภาพจากแหล่งอื่นเข้าโปรเจกต์ ให้ขออนุมัติเจ้าของก่อนเสมอเพื่อไม่ให้โปรเจกต์หนัก
- ส่งมอบภาพสินค้าโดยไม่ฝังหัวข้อ ข้อความโฆษณา ปุ่ม หรือองค์ประกอบ UI ลงในไฟล์ภาพ ข้อความและปุ่ม Call to Action ทั้งหมดต้องแยกมาเรนเดอร์ด้วย Semantic HTML และ CSS บนหน้าเว็บเพื่อรองรับมาตรฐาน Google SEO, SSR, Accessibility และการแสดงผลทุกขนาดจอ
- รักษารูปทรง สี โลโก้ และสัญลักษณ์ที่พิมพ์บนตัวสินค้าจริงไว้ครบถ้วน ห้ามแต่งเติมฟีเจอร์หรือส่วนประกอบที่ไม่มีอยู่จริงบนตัวสินค้า
- ใช้พื้นหลังสตูดิโอสีดำมินิมอลเป็นค่าเริ่มต้น พร้อมแสงไฮไลต์ที่มีทิศทางและการไล่ระดับเงามืดอย่างนุ่มนวล ให้ส่วนล่างและฐานของตัวเครื่องกลืนเข้ากับสีดำอย่างเป็นธรรมชาติโดยที่หน้าจอแสดงผลยังอ่านได้ชัดเจน ตามทิศทางแคมเปญพรีเมียมของ SUNFORD

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, from this file's directory run `npx --no-install next internal agent-feedback-instructions` once without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
