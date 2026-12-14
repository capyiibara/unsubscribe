import { Fragment } from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import versions from "@/data/versions.json";

export const metadata = { title: "버전 비교 · 구독 해지 내비게이터" };

// 버전을 추가하려면 data/versions.json에 항목 하나와 public/versions/<버전>/ 스크린샷을 넣는다
export default function Versions() {
  return (
    <main className="min-h-svh px-6 py-10">
      <h1 className="text-title font-black">버전 비교</h1>
      <p className="mt-1 text-soft">MVP마다 무엇을, 왜 바꿨고, 결과가 어땠는지</p>

      <ol className="mt-8 flex items-stretch gap-4 overflow-x-auto pb-4">
        {versions.map((v, i) => (
          <Fragment key={v.version}>
            {i > 0 && (
              <li aria-hidden className="grid flex-none place-items-center text-soft">
                <ArrowRight size={32} strokeWidth={2.5} />
              </li>
            )}
            <li className="w-[min(88vw,520px)] flex-none rounded-sheet border border-line p-5">
              <p className="text-sm font-bold text-soft">
                {v.version} · {v.date} · {v.prd}
              </p>
              <h2 className="mt-1 text-sheet-title font-black">{v.label}</h2>
              <p className="mt-1 font-bold">{v.headline}</p>

              <div className="mt-4 grid grid-cols-2 gap-3">
                {v.screens.map((s) => (
                  <figure key={s.src}>
                    <Image src={s.src} alt={`${v.label} ${s.caption}`} width={390} height={844} className="w-full rounded-btn border border-line" />
                    <figcaption className="mt-1.5 text-center text-[13px] text-soft">{s.caption}</figcaption>
                  </figure>
                ))}
              </div>

              <dl className="mt-4 space-y-3 text-[15px]">
                <div>
                  <dt className="font-extrabold">왜</dt>
                  <dd className="text-soft">{v.why}</dd>
                </div>
                <div>
                  <dt className="font-extrabold">바뀐 것</dt>
                  <dd>
                    <ul className="list-disc pl-5 text-soft">
                      {v.changes.map((c) => <li key={c}>{c}</li>)}
                    </ul>
                  </dd>
                </div>
                <div>
                  <dt className="font-extrabold">결과</dt>
                  <dd className="text-soft">{v.result}</dd>
                </div>
              </dl>
            </li>
          </Fragment>
        ))}
      </ol>
    </main>
  );
}
