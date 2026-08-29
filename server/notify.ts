import { User } from "./models/User";
import { Notification } from "./models/Notification";
import { Alert } from "./models/Alert";
import { newPublicId } from "./utils";

const client = process.env.CLIENT_URL || "http://localhost:3000";

export async function notify(input: {
  userId: string;
  type: "application" | "status" | "alert" | "system";
  title: string;
  body: string;
  link?: string;
  email?: string;
}) {
  if (!input.userId) return;
  await Notification.create({
    publicId: newPublicId("n"),
    userId: input.userId,
    type: input.type,
    title: input.title,
    body: input.body,
    link: input.link || "",
    read: false,
  });

  let email = input.email;
  if (!email) {
    const user = await User.findOne({ publicId: input.userId });
    email = user?.email;
  }
  if (email) {
    console.log(`[CareerPak] Email to ${email}: ${input.title} — ${input.body} (${client}${input.link || ""})`);
  }
}

export async function notifyJobAlerts(job: {
  publicId: string;
  title: string;
  slug: string;
  city: string;
  category: string;
  tags?: string[];
}) {
  const alerts = await Alert.find({ enabled: true });
  const hay = `${job.title} ${(job.tags || []).join(" ")} ${job.city}`.toLowerCase();
  const seen = new Set<string>();
  for (const alert of alerts) {
    if (seen.has(alert.userId)) continue;
    const keywordOk = hay.includes(String(alert.keyword).toLowerCase());
    const categoryOk = alert.category === "all" || alert.category === job.category;
    const cityOk = alert.city === "all" || alert.city === job.city;
    if (!keywordOk || !categoryOk || !cityOk) continue;
    seen.add(alert.userId);
    await notify({
      userId: alert.userId,
      type: "alert",
      title: `New match: ${job.title}`,
      body: `A job in ${job.city} matches your alert for “${alert.keyword}”.`,
      link: `/jobs/${job.slug}`,
    });
  }
}
