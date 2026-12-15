// src/pages/RepairPage.tsx
import { usePartner } from '../hooks/usePartner'
import { NeedPicker } from '../components/NeedPicker'
import { TalkHeader } from '../components/TalkHeader'
import { repairs } from '../utils/talk'

export function RepairPage() {
  const { userId, partnerId, partnerName } = usePartner()

  return (
    <div className="day-page">
      <TalkHeader
        eyebrow="after a rough moment"
        title="Make it right"
        sub={`Gentle ways to reach ${partnerName}. Pick whatever is true right now. Nobody has to answer straight away.`}
      />
      <section className="day-section" aria-labelledby="repair-title">
        <h2 id="repair-title">What I’d like to say…</h2>
        <NeedPicker options={repairs} userId={userId} partnerId={partnerId} partnerName={partnerName} onSent={() => undefined} />
      </section>
    </div>
  )
}