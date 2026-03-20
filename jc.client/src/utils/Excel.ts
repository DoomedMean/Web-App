import type { AxiosResponse } from "axios";

export const downloadFile = (response: AxiosResponse<Blob>) => {
  const blob = response.data;

  const contentDisposition = response.headers['content-disposition'];
  let fileName = "Items_Template.xlsx";

  if (contentDisposition) {
    const utf8Match = contentDisposition.match(/filename\*=UTF-8''(.+)/);
    const asciiMatch = contentDisposition.match(/filename="?([^"]+)"?/);

    if (utf8Match?.[1]) {
      fileName = decodeURIComponent(utf8Match[1]);
    } else if (asciiMatch?.[1]) {
      fileName = asciiMatch[1];
    }
  }

  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  window.URL.revokeObjectURL(url);
};