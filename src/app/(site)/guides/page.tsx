import type { Metadata } from "next";
import {
  technicalManualIndex,
  technicalManualTitle,
} from "@/features/content/data/technical-manuals";
import { getSiteUrl } from "@/lib/site-url";
import { GuidebookIndex } from "./guidebook";

export const metadata: Metadata = {
  title: technicalManualTitle,
  description: "คู่มือการใช้งาน การติดตั้ง และการเลือกเครื่องชั่งและอุปกรณ์ซันฟอร์ด",
  alternates: { canonical: getSiteUrl(technicalManualIndex) },
};

export default GuidebookIndex;
