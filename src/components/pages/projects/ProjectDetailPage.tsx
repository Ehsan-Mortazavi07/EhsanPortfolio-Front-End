"use client";

import { Button } from "@heroui/react";
import { ExportSquare, ProgrammingArrow } from "iconsax-reactjs";
import NextLink from "next/link";
import { PageHeroBand, PublicPageLayout } from "@/components/common/shell";
import { PATHS } from "@/common/constants";
import { ProjectGallery } from "./ProjectGallery";
import { useTranslation } from "@/common/i18n/useTranslation";
import { useLocalizedText } from "@/common/i18n/useLocalizedText";
import type { ProjectDto, SiteSettingsDto } from "@/common/interfaces";
import { isSafeExternalUrl, resolvePublicUploadUrl } from "@/common/utils";

type Props = { project: ProjectDto; settings: SiteSettingsDto };

export function ProjectDetailPage({ project, settings }: Props) {
  const { t } = useTranslation();
  const l = useLocalizedText();
  const bodyHtml = l(project.contentHtml, project.contentHtmlFa);
  const images = [...new Set([project.coverImageUrl, ...(project.gallery ?? [])])]
    .map((image) => (image ? resolvePublicUploadUrl(image) : null))
    .filter((image): image is string => Boolean(image));

  return (
    <PublicPageLayout
      settings={settings}
      hero={<PageHeroBand label={t("projects.label")} title={l(project.title, project.titleFa)} />}
    >
      <article className="project-detail section-container max-w-5xl py-16">
        <NextLink href={PATHS.PROJECTS} className="detail-back-link">
          {t("projects.back")}
        </NextLink>

        {images.length > 0 ? (
          <div className="mt-8">
            <ProjectGallery key={project.slug} images={images} title={l(project.title, project.titleFa)} />
          </div>
        ) : null}

        <div className="mx-auto max-w-3xl">
          <p className="project-detail-lead mt-8">{l(project.excerpt, project.excerptFa)}</p>

          {project.tags.length > 0 ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <span key={tag} className="tag-pill">
                  {tag}
                </span>
              ))}
            </div>
          ) : null}

          {bodyHtml ? (
            <div className="prose-portfolio mt-10" dangerouslySetInnerHTML={{ __html: bodyHtml }} />
          ) : (
            <div className="prose-portfolio mt-10">
              <p>{l(project.description, project.descriptionFa)}</p>
            </div>
          )}

          <div className="project-detail-actions mt-10 flex flex-wrap gap-3">
            {isSafeExternalUrl(project.liveUrl) && (
              <Button variant="primary" className="rounded-full font-semibold" onPress={() => window.open(project.liveUrl!, "_blank", "noopener,noreferrer")}>
                <ExportSquare size={16} variant="Linear" /> {t("projects.viewSite")}
              </Button>
            )}
            {isSafeExternalUrl(project.repoUrl) && (
              <Button variant="secondary" className="rounded-full font-semibold" onPress={() => window.open(project.repoUrl!, "_blank", "noopener,noreferrer")}>
                <ProgrammingArrow size={16} variant="Linear" /> {t("projects.sourceCode")}
              </Button>
            )}
          </div>
        </div>
      </article>
    </PublicPageLayout>
  );
}
