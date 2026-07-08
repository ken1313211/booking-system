import { CmsFrame } from "@/components/cms-frame";
import { EventEditor } from "@/components/event-editor";

export default function EditEventPage({ params }: { params: { id: string } }) {
  return (
    <CmsFrame>
      <p className="eyebrow">Edit event</p>
      <h1>Event details</h1>
      <EventEditor eventId={params.id} />
    </CmsFrame>
  );
}
