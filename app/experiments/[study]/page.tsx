import { notFound } from "next/navigation";
import { Lab } from "../../../graphics/Lab";
import { studies } from "../../../graphics/studies";

export function generateStaticParams() {
  return studies.map(({ slug }) => ({ study: slug }));
}

async function findStudy(params: Promise<{ study: string }>) {
  const { study } = await params;
  return studies.find(({ slug }) => slug === study) ?? notFound();
}

export async function generateMetadata({ params }: { params: Promise<{ study: string }> }) {
  return { title: (await findStudy(params)).title };
}

export default async function ExperimentPage({ params }: { params: Promise<{ study: string }> }) {
  return <Lab study={await findStudy(params)} />;
}
