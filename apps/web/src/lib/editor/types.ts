/** An export format as shown in the editor's Export menu (sent by the server). */
export interface ExportOption {
	readonly format: string;
	readonly label: string;
	readonly description: string;
}
