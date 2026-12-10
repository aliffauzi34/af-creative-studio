"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2 } from "lucide-react";
import type {
  AboutPageSections,
  CatalogPageSections,
  ContactPageSections,
  DistributionPageSections,
} from "@/lib/defaults";
import ImageUploadField from "@/components/admin/ImageUploadField";

type PageBundle<T> = {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  ogImageUrl: string;
  sections: T;
  translations?: {
    id?: {
      title?: string;
      metaTitle?: string;
      metaDescription?: string;
      sections?: Record<string, unknown>;
    };
  };
};

export default function PagesEditorForm({
  aboutPage,
  distributionPage,
  contactPage,
  musicPage,
  artistsPage,
  submitPage,
}: {
  aboutPage: PageBundle<AboutPageSections>;
  distributionPage: PageBundle<DistributionPageSections>;
  contactPage: PageBundle<ContactPageSections>;
  musicPage: PageBundle<CatalogPageSections>;
  artistsPage: PageBundle<CatalogPageSections>;
  submitPage: PageBundle<CatalogPageSections>;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<
    "about" | "distribution" | "contact" | "music" | "artists" | "submit"
  >("about");

  const [about, setAbout] = useState(aboutPage);
  const [distribution, setDistribution] = useState(distributionPage);
  const [contact, setContact] = useState(contactPage);
  const [music, setMusic] = useState(musicPage);
  const [artists, setArtists] = useState(artistsPage);
  const [submit, setSubmit] = useState(submitPage);

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tabs = [
    { id: "about", label: "About" },
    { id: "distribution", label: "Distribution" },
    { id: "contact", label: "Contact" },
    { id: "music", label: "Music Catalog" },
    { id: "artists", label: "Artists" },
    { id: "submit", label: "Submit Music" },
  ] as const;

  async function handleSaveCurrent(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(null);

    const payloadMap = {
      about,
      distribution,
      contact,
      music,
      artists,
      submit,
    };
    const current = payloadMap[activeTab];

    try {
      const res = await fetch(`/api/admin/pages/${activeTab}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: current.title,
          metaTitle: current.metaTitle,
          metaDescription: current.metaDescription,
          ogImageUrl: current.ogImageUrl,
          sections: current.sections,
          translations: current.translations ?? {},
        }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Failed to save page");
      }

      setSaved(true);
      router.refresh();
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save page");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSaveCurrent} className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="timecode text-xs uppercase text-accent">
            CMS // PAGE CONTENT EDITOR
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-foreground">
            Pages
          </h1>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-sm bg-primary px-6 py-2.5 text-sm font-semibold text-background transition hover:bg-primary-ink disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : saved ? (
            <Check className="h-4 w-4 text-accent" />
          ) : null}
          {saving ? "Saving..." : saved ? "Saved" : `Save ${tabs.find((t) => t.id === activeTab)?.label}`}
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5 border-b border-border pb-3">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActiveTab(tab.id);
              setError(null);
              setSaved(false);
            }}
            className={`rounded-sm px-4 py-2 text-xs font-semibold transition ${
              activeTab === tab.id
                ? "bg-primary text-background"
                : "border border-border bg-background text-foreground/75 hover:border-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-sm border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {activeTab === "about" && (
        <div className="space-y-6 border border-border bg-background p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="timecode block text-[11px] uppercase text-secondary">
                Section Label
              </label>
              <input
                type="text"
                value={about.sections.label}
                onChange={(e) =>
                  setAbout({
                    ...about,
                    sections: { ...about.sections, label: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="timecode block text-[11px] uppercase text-secondary">
                Heading
              </label>
              <textarea
                rows={2}
                value={about.sections.heading}
                onChange={(e) =>
                  setAbout({
                    ...about,
                    sections: { ...about.sections, heading: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="timecode block text-[11px] uppercase text-secondary">
                Intro Text
              </label>
              <textarea
                rows={2}
                value={about.sections.intro}
                onChange={(e) =>
                  setAbout({
                    ...about,
                    sections: { ...about.sections, intro: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="timecode block text-[11px] uppercase text-secondary">
                Story Heading
              </label>
              <input
                type="text"
                value={about.sections.storyHeading}
                onChange={(e) =>
                  setAbout({
                    ...about,
                    sections: {
                      ...about.sections,
                      storyHeading: e.target.value,
                    },
                  })
                }
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="timecode block text-[11px] uppercase text-secondary">
                Story Body
              </label>
              <textarea
                rows={5}
                value={about.sections.storyBody}
                onChange={(e) =>
                  setAbout({
                    ...about,
                    sections: { ...about.sections, storyBody: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <ImageUploadField
                label="About Page Feature Image"
                purpose="page"
                value={about.sections.imageUrl}
                onChange={(url) =>
                  setAbout({
                    ...about,
                    sections: { ...about.sections, imageUrl: url },
                  })
                }
              />
            </div>
            <div>
              <label className="timecode block text-[11px] uppercase text-secondary">
                CTA Label
              </label>
              <input
                type="text"
                value={about.sections.ctaLabel}
                onChange={(e) =>
                  setAbout({
                    ...about,
                    sections: { ...about.sections, ctaLabel: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="timecode block text-[11px] uppercase text-secondary">
                CTA Destination
              </label>
              <input
                type="text"
                value={about.sections.ctaHref}
                onChange={(e) =>
                  setAbout({
                    ...about,
                    sections: { ...about.sections, ctaHref: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <label className="flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={about.sections.showFocus}
                onChange={(e) =>
                  setAbout({
                    ...about,
                    sections: {
                      ...about.sections,
                      showFocus: e.target.checked,
                    },
                  })
                }
              />
              Show Label Focus Pillars Section
            </label>
          </div>
        </div>
      )}

      {activeTab === "distribution" && (
        <div className="space-y-6 border border-border bg-background p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="timecode block text-[11px] uppercase text-secondary">
                Section Label
              </label>
              <input
                type="text"
                value={distribution.sections.label}
                onChange={(e) =>
                  setDistribution({
                    ...distribution,
                    sections: {
                      ...distribution.sections,
                      label: e.target.value,
                    },
                  })
                }
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="timecode block text-[11px] uppercase text-secondary">
                Headline
              </label>
              <textarea
                rows={2}
                value={distribution.sections.heading}
                onChange={(e) =>
                  setDistribution({
                    ...distribution,
                    sections: {
                      ...distribution.sections,
                      heading: e.target.value,
                    },
                  })
                }
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="timecode block text-[11px] uppercase text-secondary">
                Intro Description
              </label>
              <textarea
                rows={3}
                value={distribution.sections.intro}
                onChange={(e) =>
                  setDistribution({
                    ...distribution,
                    sections: {
                      ...distribution.sections,
                      intro: e.target.value,
                    },
                  })
                }
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <ImageUploadField
                label="Distribution Page Banner Image (Optional)"
                purpose="page"
                value={distribution.sections.imageUrl}
                onChange={(url) =>
                  setDistribution({
                    ...distribution,
                    sections: { ...distribution.sections, imageUrl: url },
                  })
                }
              />
            </div>
            <div>
              <label className="timecode block text-[11px] uppercase text-secondary">
                CTA Label
              </label>
              <input
                type="text"
                value={distribution.sections.ctaLabel}
                onChange={(e) =>
                  setDistribution({
                    ...distribution,
                    sections: {
                      ...distribution.sections,
                      ctaLabel: e.target.value,
                    },
                  })
                }
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="timecode block text-[11px] uppercase text-secondary">
                CTA Destination
              </label>
              <input
                type="text"
                value={distribution.sections.ctaHref}
                onChange={(e) =>
                  setDistribution({
                    ...distribution,
                    sections: {
                      ...distribution.sections,
                      ctaHref: e.target.value,
                    },
                  })
                }
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="timecode block text-[11px] uppercase text-secondary">
                Commercial Terms Heading
              </label>
              <input
                type="text"
                value={distribution.sections.termsHeading}
                onChange={(e) =>
                  setDistribution({
                    ...distribution,
                    sections: {
                      ...distribution.sections,
                      termsHeading: e.target.value,
                    },
                  })
                }
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="timecode block text-[11px] uppercase text-secondary">
                Commercial Terms Body
              </label>
              <textarea
                rows={4}
                value={distribution.sections.termsBody}
                onChange={(e) =>
                  setDistribution({
                    ...distribution,
                    sections: {
                      ...distribution.sections,
                      termsBody: e.target.value,
                    },
                  })
                }
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="space-y-3 border-t border-border pt-4">
            <div className="flex flex-wrap gap-6">
              <label className="flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={distribution.sections.showSteps}
                  onChange={(e) =>
                    setDistribution({
                      ...distribution,
                      sections: {
                        ...distribution.sections,
                        showSteps: e.target.checked,
                      },
                    })
                  }
                />
                Show 5-Step Distribution Workflow
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={distribution.sections.showTerms}
                  onChange={(e) =>
                    setDistribution({
                      ...distribution,
                      sections: {
                        ...distribution.sections,
                        showTerms: e.target.checked,
                      },
                    })
                  }
                />
                Show Commercial Terms Section
              </label>
            </div>

            {distribution.sections.steps.map((st, idx) => (
              <div
                key={st.step}
                className="grid grid-cols-1 gap-3 border border-border bg-muted/30 p-3 sm:grid-cols-12"
              >
                <div className="sm:col-span-2">
                  <label className="timecode text-[10px] uppercase text-secondary">
                    Step
                  </label>
                  <input
                    type="text"
                    value={st.step}
                    onChange={(e) => {
                      const next = [...distribution.sections.steps];
                      next[idx] = { ...next[idx], step: e.target.value };
                      setDistribution({
                        ...distribution,
                        sections: { ...distribution.sections, steps: next },
                      });
                    }}
                    className="mt-1 w-full rounded-sm border border-border bg-background px-2 py-1.5 text-xs"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="timecode text-[10px] uppercase text-secondary">
                    Title
                  </label>
                  <input
                    type="text"
                    value={st.title}
                    onChange={(e) => {
                      const next = [...distribution.sections.steps];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setDistribution({
                        ...distribution,
                        sections: { ...distribution.sections, steps: next },
                      });
                    }}
                    className="mt-1 w-full rounded-sm border border-border bg-background px-2 py-1.5 text-xs"
                  />
                </div>
                <div className="sm:col-span-6">
                  <label className="timecode text-[10px] uppercase text-secondary">
                    Description
                  </label>
                  <input
                    type="text"
                    value={st.description}
                    onChange={(e) => {
                      const next = [...distribution.sections.steps];
                      next[idx] = { ...next[idx], description: e.target.value };
                      setDistribution({
                        ...distribution,
                        sections: { ...distribution.sections, steps: next },
                      });
                    }}
                    className="mt-1 w-full rounded-sm border border-border bg-background px-2 py-1.5 text-xs"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "contact" && (
        <div className="space-y-4 border border-border bg-background p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="timecode block text-[11px] uppercase text-secondary">
                Label
              </label>
              <input
                type="text"
                value={contact.sections.label}
                onChange={(e) =>
                  setContact({
                    ...contact,
                    sections: { ...contact.sections, label: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="timecode block text-[11px] uppercase text-secondary">
                Heading
              </label>
              <textarea
                rows={2}
                value={contact.sections.heading}
                onChange={(e) =>
                  setContact({
                    ...contact,
                    sections: { ...contact.sections, heading: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="timecode block text-[11px] uppercase text-secondary">
                Intro Text
              </label>
              <textarea
                rows={3}
                value={contact.sections.intro}
                onChange={(e) =>
                  setContact({
                    ...contact,
                    sections: { ...contact.sections, intro: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="timecode block text-[11px] uppercase text-secondary">
                Submission Guidance Note
              </label>
              <textarea
                rows={2}
                value={contact.sections.officeHoursNote}
                onChange={(e) =>
                  setContact({
                    ...contact,
                    sections: {
                      ...contact.sections,
                      officeHoursNote: e.target.value,
                    },
                  })
                }
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="timecode block text-[11px] uppercase text-secondary">
                CTA Label
              </label>
              <input
                type="text"
                value={contact.sections.ctaLabel}
                onChange={(e) =>
                  setContact({
                    ...contact,
                    sections: { ...contact.sections, ctaLabel: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="timecode block text-[11px] uppercase text-secondary">
                CTA Destination
              </label>
              <input
                type="text"
                value={contact.sections.ctaHref}
                onChange={(e) =>
                  setContact({
                    ...contact,
                    sections: { ...contact.sections, ctaHref: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 border-t border-border pt-4 text-xs font-semibold">
            <input
              type="checkbox"
              checked={contact.sections.showForm}
              onChange={(e) =>
                setContact({
                  ...contact,
                  sections: { ...contact.sections, showForm: e.target.checked },
                })
              }
            />
            Display Contact Inquiry Form
          </label>
        </div>
      )}

      {(activeTab === "music" ||
        activeTab === "artists" ||
        activeTab === "submit") && (
        <div className="space-y-4 border border-border bg-background p-6">
          {(() => {
            const state =
              activeTab === "music"
                ? music
                : activeTab === "artists"
                  ? artists
                  : submit;
            const setter =
              activeTab === "music"
                ? setMusic
                : activeTab === "artists"
                  ? setArtists
                  : setSubmit;

            return (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="timecode block text-[11px] uppercase text-secondary">
                    Label
                  </label>
                  <input
                    type="text"
                    value={state.sections.label}
                    onChange={(e) =>
                      setter({
                        ...state,
                        sections: { ...state.sections, label: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="timecode block text-[11px] uppercase text-secondary">
                    Heading
                  </label>
                  <input
                    type="text"
                    value={state.sections.heading}
                    onChange={(e) =>
                      setter({
                        ...state,
                        sections: {
                          ...state.sections,
                          heading: e.target.value,
                        },
                      })
                    }
                    className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="timecode block text-[11px] uppercase text-secondary">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={state.sections.description}
                    onChange={(e) =>
                      setter({
                        ...state,
                        sections: {
                          ...state.sections,
                          description: e.target.value,
                        },
                      })
                    }
                    className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="timecode block text-[11px] uppercase text-secondary">
                    CTA Label
                  </label>
                  <input
                    type="text"
                    value={state.sections.ctaLabel}
                    onChange={(e) =>
                      setter({
                        ...state,
                        sections: {
                          ...state.sections,
                          ctaLabel: e.target.value,
                        },
                      })
                    }
                    className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="timecode block text-[11px] uppercase text-secondary">
                    CTA Destination
                  </label>
                  <input
                    type="text"
                    value={state.sections.ctaHref}
                    onChange={(e) =>
                      setter({
                        ...state,
                        sections: {
                          ...state.sections,
                          ctaHref: e.target.value,
                        },
                      })
                    }
                    className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
                  />
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* Indonesian (ID) Optional Page Translations */}
      {(() => {
        const currentBundle =
          activeTab === "about"
            ? about
            : activeTab === "distribution"
              ? distribution
              : activeTab === "contact"
                ? contact
                : activeTab === "music"
                  ? music
                  : activeTab === "artists"
                    ? artists
                    : submit;

        const updateCurrentIdSection = (key: string, value: string) => {
          const patch = <T,>(bundle: PageBundle<T>): PageBundle<T> => ({
            ...bundle,
            translations: {
              ...(bundle.translations || {}),
              id: {
                ...(bundle.translations?.id || {}),
                sections: {
                  ...(bundle.translations?.id?.sections || {}),
                  [key]: value,
                },
              },
            },
          });

          if (activeTab === "about") setAbout(patch(about));
          else if (activeTab === "distribution") setDistribution(patch(distribution));
          else if (activeTab === "contact") setContact(patch(contact));
          else if (activeTab === "music") setMusic(patch(music));
          else if (activeTab === "artists") setArtists(patch(artists));
          else setSubmit(patch(submit));
        };

        const idSecs = (currentBundle.translations?.id?.sections ||
          {}) as Record<string, unknown>;
        const strFields: [string, string, boolean][] =
          activeTab === "about"
            ? [
                ["label", "Label (ID)", false],
                ["heading", "Heading (ID)", true],
                ["intro", "Intro (ID)", true],
                ["storyHeading", "Story Heading (ID)", false],
                ["storyBody", "Story Body (ID)", true],
                ["ctaLabel", "CTA Label (ID)", false],
              ]
            : activeTab === "distribution"
              ? [
                  ["label", "Label (ID)", false],
                  ["heading", "Heading (ID)", true],
                  ["intro", "Intro (ID)", true],
                  ["stepsHeading", "Workflow Heading (ID)", false],
                  ["termsHeading", "Terms Heading (ID)", false],
                  ["termsBody", "Terms Body (ID)", true],
                  ["ctaLabel", "CTA Label (ID)", false],
                ]
              : activeTab === "contact"
                ? [
                    ["label", "Label (ID)", false],
                    ["heading", "Heading (ID)", true],
                    ["intro", "Intro (ID)", true],
                    ["officeHoursNote", "Guidance Note (ID)", true],
                    ["ctaLabel", "CTA Label (ID)", false],
                  ]
                : [
                    ["label", "Label (ID)", false],
                    ["heading", "Heading (ID)", false],
                    ["description", "Description (ID)", true],
                    ["ctaLabel", "CTA Label (ID)", false],
                  ];

        return (
          <div className="space-y-4 border border-border bg-background p-6">
            <div>
              <p className="timecode text-xs uppercase text-accent">
                INDONESIAN (ID) OVERRIDES FOR /{activeTab}
              </p>
              <p className="mt-1 text-xs text-secondary">
                Optional Indonesian copy overrides. Blank fields use the
                built-in Indonesian translations automatically.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {strFields.map(([key, lbl, multiline]) => {
                const val = typeof idSecs[key] === "string" ? (idSecs[key] as string) : "";
                return (
                  <div key={key} className={multiline ? "sm:col-span-2" : ""}>
                    <label className="timecode block text-[11px] uppercase text-secondary">
                      {lbl}
                    </label>
                    {multiline ? (
                      <textarea
                        rows={2}
                        value={val}
                        onChange={(e) => updateCurrentIdSection(key, e.target.value)}
                        className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
                      />
                    ) : (
                      <input
                        type="text"
                        value={val}
                        onChange={(e) => updateCurrentIdSection(key, e.target.value)}
                        className="mt-1 w-full rounded-sm border border-border px-3 py-2 text-sm"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}
    </form>
  );
}
