import PagesEditorForm from "@/components/admin/PagesEditorForm";
import {
  getAboutPageData,
  getArtistsPageData,
  getContactPageData,
  getDistributionPageData,
  getMusicPageData,
  getSubmitPageData,
} from "@/lib/site-data";

export const dynamic = "force-dynamic";

export default async function AdminPagesEditorPage() {
  const [about, distribution, contact, music, artists, submit] =
    await Promise.all([
      getAboutPageData(),
      getDistributionPageData(),
      getContactPageData(),
      getMusicPageData(),
      getArtistsPageData(),
      getSubmitPageData(),
    ]);

  return (
    <PagesEditorForm
      aboutPage={{ slug: "about", ...about }}
      distributionPage={{ slug: "distribution", ...distribution }}
      contactPage={{ slug: "contact", ...contact }}
      musicPage={{ slug: "music", ...music }}
      artistsPage={{ slug: "artists", ...artists }}
      submitPage={{ slug: "submit", ...submit }}
    />
  );
}
