import { CmsFrame } from "@/components/cms-frame";
import { EventEditor } from "@/components/event-editor";

export default function NewEventPage() {
  return (
    <CmsFrame>
      <p className="eyebrow">New event</p>
      <h1>Add event</h1>
      <EventEditor />
    </CmsFrame>
  );
}
