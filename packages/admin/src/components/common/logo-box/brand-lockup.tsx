import { useEffect, useRef } from "react";

// darkhast.ir: the logo and its name. The house in the logo's centre grows into the D, the petals open, the name slides out.
const MARK = `<svg class="dk-logo" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="191 81 671 671"><defs><mask id="lm2" maskUnits="userSpaceOnUse" x="60" y="-20" width="900" height="900"><rect x="60" y="-20" width="900" height="900" fill="#fff"></rect><path d="M503 327Q518 316 533 327L599 374Q611 383 611 399V492Q611 527 576 527H446Q411 527 411 492V403Q411 388 424 380Z" fill="#000"></path></mask></defs><g mask="url(#lm2)"><g class="lg-d"><path d="M257 85H526.5A331.5 331.5 0 0 1 526.5 748H257A62 62 0 0 1 195 686V147A62 62 0 0 1 257 85Z" fill="#0a45d6"></path></g><g transform="translate(511 430)"><g class="lf f6"><g class="lb b6"><g transform="translate(-511 -430)"><g><path d="M426.2 385.8L416 378.5L412 375.3L404.4 368.1L400.7 364.1L393.8 355.6L377.8 333.1L371.2 324.8L364.4 317L357.2 309.8L349.8 303.2L337.9 294.4L329.5 289.2L320.8 284.6L311.7 280.4L297.8 275L283.4 270.4L268.9 266L254.3 262L235.6 257.5A331.5 331.5 0 0 0 207.5 506.6L220 497.9L233 489.6L250.5 479L263.9 471.6L277.4 465.2L286.6 461.6L295.9 458.7L305.4 456.5L315 455.2L319.8 454.8L329.6 454.8L339.6 455.5L349.9 456.9L360.3 459.1L388.1 466.7L393.8 468L405.2 469.6L417 470L417.1 401.3L417.8 396.7L419.5 392.7L422 389.2Z" fill="#00a8be"></path></g></g></g></g></g><g transform="translate(511 430)"><g class="lf f5"><g class="lb b5"><g transform="translate(-511 -430)"><g><path d="M417 467.6L405.3 467.2L394.3 465.6L388.7 464.3L360.9 456.8L350.3 454.6L339.9 453.1L329.7 452.4L319.7 452.4L314.7 452.8L305 454.2L295.3 456.3L285.8 459.3L276.5 463L262.8 469.5L249.3 477L231.7 487.5L218.7 495.9L206.8 504.1A331.5 331.5 0 0 0 407.7 726L405.5 714.6L402.9 697.7L401.2 680.8L400.7 669.8L401.2 659.2L402.5 648.9L404.5 638.9L407.1 629.3L410.4 620L414.2 611L418.4 602.2L425.4 589.4L430.5 581.1L438.6 569L461.6 537.1L472.2 521L446.1 521L437.7 520.4L431.1 518.6L428.4 517.3L424 514L420.7 509.6L419.4 506.9L417.6 500.3L417 491.9Z" fill="#ffb800"></path></g></g></g></g></g><g transform="translate(511 430)"><g class="lf f1"><g class="lb b1"><g transform="translate(-511 -430)"><g><path d="M580.1 367.9L609.9 341.3L643.5 312.8L654.4 303L661.3 296L668 288.6L674.3 281L680.3 273.1L686 264.8L694 252L699 243L705.9 229.3L712.4 215.3L722.7 191.7L728.4 177.3L735 158.8A331.5 331.5 0 0 0 470.9 89.7L481.2 102.8L487.7 111.8L496.9 125.4L502.4 134.7L507.1 144L511 153.5L514.1 163.1L517.5 177.5L518.9 187.1L519.7 196.8L519.9 206.5L519.7 216.2L519 226L517.3 240.7L512.2 270.3L510.3 285.4L509.6 295.3L509.3 305.3L509.4 315.2L510.2 329.6L513.4 328.2L518 327.5L522.6 328.2L525.9 329.6L529.6 331.9Z" fill="#ff8a00"></path></g></g></g></g></g><g transform="translate(511 430)"><g class="lf f2"><g class="lb b2"><g transform="translate(-511 -430)"><g><path d="M605 413.1L624 414.9L633.7 416.5L643.4 418.7L653.1 421.4L667.4 426.8L690.8 438.1L704.9 444.1L719 449L733.3 453L742.9 455.1L757.4 457.6L796.3 462.2L810.7 464.2L853.2 472.5A331.5 331.5 0 0 0 733 157.2L726.2 176.4L720.5 190.8L710.2 214.3L703.8 228.3L696.8 241.9L691.9 250.7L684 263.5L678.4 271.7L672.4 279.5L666.1 287.1L659.6 294.3L649.2 304.6L641.9 311L608.3 339.4L578.1 366.5L595.4 378.8L598 381L601.1 384.7L602.6 387.3L603.7 390.3L604.8 395.3Z" fill="#7b35ea"></path></g></g></g></g></g><g transform="translate(511 430)"><g class="lf f3"><g class="lb b3"><g transform="translate(-511 -430)"><g><path d="M586.7 519.8L593 535.8L600.5 559.5L605.5 573.5L609.3 582.6L613.5 591.5L620.4 604.5L628.1 617.1L639.3 633.3L692.6 703.4A331.5 331.5 0 0 0 853.6 470.1L811.1 461.9L796.6 459.8L757.7 455.2L743.4 452.8L733.8 450.7L719.7 446.7L705.7 441.8L691.8 435.9L668.4 424.6L653.8 419.1L644 416.3L629.3 413.2L619.4 411.8L605 410.7L605 491.9L604.4 500.3L602.6 506.9L599.8 512L596 515.8L593.6 517.3L590.9 518.6Z" fill="#12a05c"></path></g></g></g></g></g><g transform="translate(511 430)"><g class="lf f4"><g class="lb b4"><g transform="translate(-511 -430)"><g><path d="M469.4 521L456.8 539.7L436.7 567.6L428.5 579.8L423.4 588.2L416.3 601.1L412 610L408.2 619.2L404.8 628.6L402.1 638.4L400.1 648.5L398.8 659L398.3 669.8L398.8 681L400.5 698L402.1 709.4L405 724.9A331.5 331.5 0 0 0 694.7 702.2L641.2 631.9L630.1 615.8L622.5 603.3L617.8 594.8L613.5 586L607.8 572.6L602.8 558.7L595.3 535L589.1 519.2L584.3 520.4L575.9 521Z" fill="#ec1c40"></path></g></g></g></g></g><g transform="translate(511 430)"><g class="lf f0"><g class="lb b0"><g transform="translate(-511 -430)"><g><path d="M512.5 328.6L511.7 305.3L512 295.4L512.7 285.6L514.6 270.7L519.7 241L521.4 226.2L522.1 216.4L522.3 206.5L522.1 196.7L521.3 186.8L519.8 177.1L516.4 162.4L513.2 152.7L509.3 143L504.5 133.5L498.9 124.1L489.7 110.4L483.1 101.4L473.6 89.2A331.5 331.5 0 0 0 234.4 259.7L263.4 267L282.7 272.6L297 277.3L310.8 282.6L319.7 286.7L328.3 291.3L336.6 296.4L348.2 305.1L359.1 315.1L366 322.4L372.7 330.4L382.3 343.2L391.9 357.1L398.9 365.8L402.7 369.8L410.5 377.1L418.7 383.6L424.1 387.3L508.3 330.6Z" fill="#1f86ff"></path></g></g></g></g></g></g></svg>`;
const HOUSE = "M503 327Q518 316 533 327L599 374Q611 383 611 399V492Q611 527 576 527H446Q411 527 411 492V403Q411 388 424 380Z";
const BODY = "M257 85H526.5A331.5 331.5 0 0 1 526.5 748H257A62 62 0 0 1 195 686V147A62 62 0 0 1 257 85Z";
const N = 96;

function sample(svg: SVGElement, d: string) {
  const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
  p.setAttribute("d", d);
  svg.append(p);
  const length = p.getTotalLength();
  const pts = Array.from({ length: N }, (_, i) => p.getPointAtLength((length * i) / N));
  p.remove();
  // both outlines start at their topmost middle point, so they morph without turning
  const top = pts.reduce((s, q, i) => (q.y - Math.abs(q.x - 522) < pts[s].y - Math.abs(pts[s].x - 522) ? i : s), 0);
  return pts.slice(top).concat(pts.slice(0, top));
}

export function BrandLockup() {
  const path = useRef<SVGPathElement>(null);

  useEffect(() => {
    const el = path.current;
    const svg = el?.ownerSVGElement;
    if (!el || !svg || !el.getTotalLength || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const a = sample(svg, HOUSE);
    const b = sample(svg, BODY);
    const draw = (k: number) =>
      el.setAttribute("d", "M" + a.map((p, i) => `${(p.x + (b[i].x - p.x) * k).toFixed(1)} ${(p.y + (b[i].y - p.y) * k).toFixed(1)}`).join("L") + "Z");
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const k = Math.min(1, Math.max(0, (now - start - 200) / 650));
      draw(k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2);
      if (k < 1) frame = requestAnimationFrame(step);
    };
    draw(0);
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div className="dk-lock" role="img" aria-label="درخواست">
      <div className="dk-mark">
        <div dangerouslySetInnerHTML={{ __html: MARK }} />
        <svg className="dk-morph" viewBox="191 81 671 671" aria-hidden="true">
          <path ref={path} fill="#0a45d6" />
        </svg>
      </div>
      <div className="dk-word" aria-hidden="true">
        درخواست
      </div>
    </div>
  );
}

export function BrandMark() {
  return (
    <div
      className="h-6 w-6 [&>svg]:h-full [&>svg]:w-full"
      data-testid="sidebar-brand-mark"
      dangerouslySetInnerHTML={{ __html: MARK.replace(' class="dk-logo"', "") }}
    />
  );
}
