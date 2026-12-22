/**
 * Chia ảnh thành các hàng kín bề ngang, giữ nguyên tỉ lệ từng ảnh và thứ tự ảnh. `target` là tổng tỉ lệ
 * (rộng/cao) mong muốn mỗi hàng: càng lớn thì hàng càng thấp. Chọn cách chia có các hàng đều nhau nhất, nên không
 * còn một ảnh lẻ nhỏ ở cuối. Trả về cho từng ảnh: `width` là bề rộng CSS, `share` là phần bề ngang hàng (0–1).
 */
export function justifyRows(ratios: number[], target: number, gap: string): { width: string; share: number }[] {
  const count = ratios.length;
  // best[i]: chi phí thấp nhất để xếp i ảnh đầu; from[i]: ảnh mở đầu hàng cuối trong cách xếp đó.
  const best = [0, ...ratios.map(() => Infinity)];
  const from = new Array<number>(count + 1).fill(0);
  for (let end = 1; end <= count; end += 1) {
    let sum = 0;
    for (let start = end - 1; start >= 0; start -= 1) {
      sum += ratios[start];
      const cost = best[start] + Math.log(sum / target) ** 2;
      if (cost < best[end]) {
        best[end] = cost;
        from[end] = start;
      }
    }
  }

  const widths = new Array<{ width: string; share: number }>(count);
  for (let end = count; end > 0; end = from[end]) {
    const start = from[end];
    const sum = ratios.slice(start, end).reduce((total, ratio) => total + ratio, 0);
    for (let i = start; i < end; i += 1) {
      const share = ratios[i] / sum;
      // Bớt 0.5px để sai số làm tròn không đẩy ảnh cuối hàng xuống dòng; flex-grow lấp lại phần này.
      widths[i] = { width: `calc((100% - ${end - start - 1} * ${gap}) * ${share.toFixed(5)} - 0.5px)`, share };
    }
  }
  return widths;
}
