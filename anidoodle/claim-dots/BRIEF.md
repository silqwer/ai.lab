# claimDots · 정비견적서가 데이터가 되는 순간

- **Kind**: explainer, a film that prints itself (사용자 선택: "3번 — 종이 청구서가 데이터가 되는 순간")
- **Medium / style**: drawn, newsprint halftone (`halftone`) — 사용자 선택
- **Shape**: 16x9, 1920x1080 (FABLE: 페이지 + 스레드용)
- **Length**: 14 s, 420 frames at 30 fps, 120 bpm grid (one beat = 15 frames) (FABLE: "15초 안팎")
- **Sound**: silent (FABLE: 음악은 승인 단계가 하나 더 필요해서 이번엔 없음)
- **Narration**: none
- **Characters**: none. The recurring token is the orange spot ink: wherever it lands, a value has been read.

## The document

- 사용자 요청: "웹에서 실제 청구서를 찾아서 활용". A manufacturer's Korean warranty claim form is not
  public; the one real Korean form found is the statutory **자동차점검·정비견적서** (자동차관리법
  시행규칙 별지 제89호의3 서식, 2023. 6. 9. 개정, law.go.kr). The person then supplied a filled
  sample of the same form (2014 revision) as the look to aim for: computer-printed, boxed cells.
- The film's form follows the statutory layout (vehicle owner block, repair shop block, 견적구분,
  estimate table with 코드·수량·단가·계 / 공임 / 합계, totals row, issuing clause, notices).
- **Every value is made up** (ai.lab is public): shop "AI.LAB 모터스" (the papercraft garage
  street's sign), owner 홍길동, dummy business number 123-45-67890, a made-up VIN, address
  "서울시 종이구 망점로 12". Nothing from the supplied sample is copied: no name, address,
  phone, plate, VIN, serial or seal.
- Repair lines chosen so the story holds: a P0420 (catalyst efficiency) diagnosis, the catalytic
  converter and rear O2 sensor replaced. Part codes per the form's note 7 (A new, D certified
  alternative). Totals add up: parts 558,000 + labor 100,000 = 658,000 = 598,182 + VAT 59,818.

## Lettering without a font (사용자 선택: "폰트 없이")

`src/canvas-core/hangul.ts`: single-stroke Hangul assembled per syllable from its jamo (initial,
vowel, final), so any Korean text draws as pen strokes and the contract's "no font files" holds.
Latin and digits come from the engine's draftsman's capitals.

## The story in three sentences

1. A printed repair estimate lies on a desk, a grey newspaper photograph you cannot quite read.
2. A warm scan band reads it field by field; each field it passes lights up in the spot ink and
   sends its value out along a dotted leader onto a clean tag beside the form.
3. The last sheet off the press is the same desk with six fields read and a column of orange data
   tags: mileage, VIN, two repair lines, the fault code and the total.

## Where the metaphor stops being literal

The orange band is light, not a scanner head; the tags are paper cards, not a database. Only the
order (read a field, then its value appears in a structured slot) is meant literally.

## Process (the style's own make-ready grammar)

A new sheet is thrown onto the delivery pile every beat. Sheets 0-3: the press comes up to colour
and the spot is nudged into register. Sheets 4-21: six fields, three sheets each (band on the
field / field lit and leader growing / tag landed). Sheet 22: the band gone. Then the hold.
