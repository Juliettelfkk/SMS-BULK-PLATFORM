import api from "./axiosConfig";

interface ExportServiceParams {
  value: string;
  format: "csv" | "xlsx";
}

const ExportService = {
  async exportData({ value, format }: ExportServiceParams): Promise<Blob> {
    try {
      const response = await api.get(`/api/${value}`, {
        params: {
          format: format,
        },
        responseType: "blob", // We expect a blob response for file downloads
      });

      return response.data; // Returning the Blob data directly
    } catch (error) {
      console.error("Export failed:", error);
      throw new Error("Export failed");
    }
  },
};

export default ExportService;
