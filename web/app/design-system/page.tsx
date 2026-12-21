import { notFound } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export const metadata = { title: "디자인 시스템 · 구독오프", robots: { index: false, follow: false } };

const variants = ["default", "secondary", "outline", "ghost", "destructive", "link"] as const;
const sizes = ["xs", "sm", "default", "lg"] as const;
const iconSizes = ["icon-xs", "icon-sm", "icon", "icon-lg"] as const;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line py-8">
      <h2 className="text-sheet-title font-extrabold">{title}</h2>
      <div className="mt-4 space-y-5">{children}</div>
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-2 text-[13px] font-semibold text-soft">{label}</p>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  );
}

export default function DesignSystem() {
  // 운영자용: 배포(Vercel)에서는 404, 로컬 dev에서만 보임. 스토리북으로 옮기면 이 페이지는 지움
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <main className="mx-auto min-h-svh max-w-5xl px-6 py-10">
      <h1 className="text-title font-black">디자인 시스템</h1>
      <p className="mt-1 text-soft">shadcn/ui 컴포넌트를 variant·상태별로 모아 봐요. 다크모드는 OS 설정을 따라가요. 포커스 테두리는 Tab 키로 옮겨 다니며 확인해요.</p>

      <Section title="Button">
        <Row label="variant">
          {variants.map((v) => <Button key={v} variant={v}>{v}</Button>)}
        </Row>
        <Row label="disabled">
          {variants.map((v) => <Button key={v} variant={v} disabled>{v}</Button>)}
        </Row>
        <Row label="size">
          {sizes.map((s) => <Button key={s} size={s}>{s}</Button>)}
        </Row>
        <Row label="icon size">
          {iconSizes.map((s) => <Button key={s} size={s} variant="outline" aria-label={`추가 (${s})`}><Plus /></Button>)}
        </Row>
        <Row label="아이콘 + 글자 · aria-invalid">
          <Button><Plus data-icon="inline-start" />구독 추가</Button>
          <Button variant="destructive"><Trash2 data-icon="inline-start" />해지</Button>
          <Button variant="outline" aria-invalid>오류 상태</Button>
        </Row>
      </Section>

      <Section title="Input">
        <div className="grid max-w-md gap-3">
          <Input placeholder="기본 · 서비스 이름 검색" aria-label="기본" />
          <Input placeholder="포커스 · 들어오면 바로 커서가 놓여요" aria-label="포커스" autoFocus />
          <Input defaultValue="넷플릭스" aria-label="값 있음" />
          <Input placeholder="disabled" disabled aria-label="disabled" />
          <Input defaultValue="잘못된 값" aria-invalid aria-label="aria-invalid" />
          <Input type="file" aria-label="file" />
        </div>
      </Section>

      <Section title="Card">
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>넷플릭스</CardTitle>
              <CardDescription>size=&quot;default&quot; · 헤더·본문·푸터</CardDescription>
              <CardAction><Badge variant="secondary">웹에서만</Badge></CardAction>
            </CardHeader>
            <CardContent>월 13,500원 · 1년 162,000원</CardContent>
            <CardFooter><Button className="w-full">해지 화면 열기</Button></CardFooter>
          </Card>
          <Card size="sm">
            <CardHeader>
              <CardTitle>유튜브 프리미엄</CardTitle>
              <CardDescription>size=&quot;sm&quot;</CardDescription>
            </CardHeader>
            <CardContent>월 14,900원</CardContent>
          </Card>
        </div>
      </Section>

      <Section title="Badge">
        <Row label="variant">
          {variants.map((v) => <Badge key={v} variant={v}>{v}</Badge>)}
        </Row>
        <Row label="아이콘">
          <Badge><Plus data-icon="inline-start" />새로 추가</Badge>
        </Row>
      </Section>

      <Section title="Dialog">
        <Row label="닫기 버튼 있음 · 없음 · 푸터 닫기">
          <Dialog>
            <DialogTrigger render={<Button variant="outline" />}>기본</DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>넷플릭스 해지</DialogTitle>
                <DialogDescription>오른쪽 위 X나 Esc로 닫혀요.</DialogDescription>
              </DialogHeader>
            </DialogContent>
          </Dialog>
          <Dialog>
            <DialogTrigger render={<Button variant="outline" />}>닫기 버튼 없음</DialogTrigger>
            <DialogContent showCloseButton={false}>
              <DialogHeader>
                <DialogTitle>showCloseButton=false</DialogTitle>
                <DialogDescription>Esc나 바깥을 눌러 닫아요.</DialogDescription>
              </DialogHeader>
            </DialogContent>
          </Dialog>
          <Dialog>
            <DialogTrigger render={<Button variant="destructive" />}>해지 확인</DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>정말 해지할까요?</DialogTitle>
                <DialogDescription>해지 버튼은 서비스 화면에서 직접 눌러요.</DialogDescription>
              </DialogHeader>
              <DialogFooter showCloseButton>
                <Button variant="destructive">해지 화면 열기</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </Row>
      </Section>
    </main>
  );
}
