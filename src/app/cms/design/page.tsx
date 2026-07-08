"use client";

import { FormEvent, useEffect, useState } from "react";
import { CmsFrame } from "@/components/cms-frame";
import { defaultSiteSettings } from "@/lib/defaults";
import { getSiteSettings, saveSiteSettings, uploadPublicFile } from "@/lib/firestore";
import type { SiteSettings } from "@/lib/types";

export default function CmsDesignPage() {
  const [settings, setSettings] = useState<SiteSettings>(defaultSiteSettings);
  const [logo, setLogo] = useState<File | null>(null);
  const [banner, setBanner] = useState<File | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    getSiteSettings().then(setSettings);
  }, []);

  function setField(field: keyof SiteSettings, value: string) {
    setSettings({ ...settings, [field]: value });
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    let next = { ...settings };
    if (logo) next.logoUrl = await uploadPublicFile("site/logo", logo);
    if (banner) next.bannerUrl = await uploadPublicFile("site/banners", banner);
    await saveSiteSettings(next);
    setSettings(next);
    setMessage("Design settings saved.");
  }

  return (
    <CmsFrame>
      <p className="eyebrow">Design</p>
      <h1>Site branding</h1>
      <form className="panel form-grid" onSubmit={save}>
        <label className="field">
          Site name
          <input value={settings.siteName} onChange={(e) => setField("siteName", e.target.value)} />
        </label>
        <label className="field">
          Primary color
          <input
            type="color"
            value={settings.primaryColor}
            onChange={(e) => setField("primaryColor", e.target.value)}
          />
        </label>
        <label className="field">
          Accent color
          <input
            type="color"
            value={settings.accentColor}
            onChange={(e) => setField("accentColor", e.target.value)}
          />
        </label>
        <label className="field">
          Logo
          <input type="file" accept="image/*" onChange={(e) => setLogo(e.target.files?.[0] ?? null)} />
        </label>
        <label className="field-full">
          Homepage headline
          <input value={settings.headline} onChange={(e) => setField("headline", e.target.value)} />
        </label>
        <label className="field-full">
          Homepage intro
          <textarea value={settings.intro} onChange={(e) => setField("intro", e.target.value)} />
        </label>
        <label className="field-full">
          Homepage banner
          <input type="file" accept="image/*" onChange={(e) => setBanner(e.target.files?.[0] ?? null)} />
        </label>
        <button className="button field-full" type="submit">
          Save design
        </button>
        {message && <p className="notice field-full">{message}</p>}
      </form>
    </CmsFrame>
  );
}
