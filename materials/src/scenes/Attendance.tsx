import { Note, Slide } from "../components/Slide";

const workshopRegistration = {
  title: "ワークショップ登録",
  image: "1_ワークショップ_Luma登録.png",
  url: "https://luma.com/mqrmqmrf",
  registration: true,
};
const workshopCheckIn = {
  title: "ワークショップチェックイン",
  image: "2_ワークショップ_チェックイン.png",
  url: "https://bit.ly/oaisc-check-in",
};
const workshopCheckOut = {
  title: "ワークショップチェックアウト",
  image: "3_ワークショップ_チェックアウト.png",
  url: "https://bit.ly/oaisc-check-out",
};
const studioRegistration = {
  title: "スタジオ登録",
  image: "4_スタジオ_Luma登録.png",
  url: "https://luma.com/qw1f43d2",
  registration: true,
};
const studioCheckIn = {
  title: "スタジオチェックイン",
  image: "5_スタジオ_チェックイン.png",
  url: "https://bit.ly/oaisc-studio-sessions",
};

function AttendanceCards({ items }: {
  items: { title: string; image: string; url: string; registration?: boolean }[];
}) {
  return (
    <div className={`attendance-cards attendance-count-${items.length}`}>
      {items.map((item, i) => (
        <section className="attendance-card" key={item.url}>
          <span className="attendance-order">{String(i + 1).padStart(2, "0")}</span>
          <h2>{item.title}</h2>
          <a className="attendance-link" href={item.url} target="_blank" rel="noopener noreferrer">
            <svg
              className="attendance-qr"
              viewBox={item.registration ? "140 20 620 620" : "101 20 698 700"}
              role="img"
              aria-label={`${item.title}のQRコード`}
            >
              <image href={`./qr/${item.image}`} width="900" height={item.registration ? 860 : 940} />
            </svg>
            <span className="attendance-action">{item.registration ? "Lumaで登録する" : "フォームを開く"} ↗</span>
            <span className="attendance-url">{item.url.replace("https://", "")}</span>
          </a>
        </section>
      ))}
    </div>
  );
}

export function WorkshopAttendance({ lead }: { lead: string }) {
  return (
    <Slide title="ワークショップの登録・チェックイン" lead={lead} className="attendance">
      <AttendanceCards items={[workshopRegistration, workshopCheckIn]} />
      <Note>スマートフォンでQRコードを読み取るか、QRコード下のリンクから同じページを開けます。</Note>
    </Slide>
  );
}

export function StudioAttendance({ lead }: { lead: string }) {
  return (
    <Slide title="ワークショップのチェックアウトとスタジオの参加手続き" lead={lead} className="attendance">
      <AttendanceCards items={[workshopCheckOut, studioRegistration, studioCheckIn]} />
      <Note>スタジオに登録済みの方は、登録を省略してチェックインへ。QRコード下のリンクからも開けます。</Note>
    </Slide>
  );
}
