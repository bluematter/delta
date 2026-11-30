// Media providers turn a prompt into a hosted file. Images ship today; video and
// voice are declared so a provider can add them without changing callers.
export type MediaKind = "image" | "video" | "voice";

export type MediaRequest = {
  kind: MediaKind;
  prompt: string;
  // Hints a provider may use. Unknown hints are ignored.
  aspect?: "16:9" | "1:1" | "9:16";
};

export type MediaResult = { url: string; kind: MediaKind };

export interface MediaProvider {
  id: string;
  label: string;
  kinds: MediaKind[];
  isConfigured(): boolean;
  generate(req: MediaRequest): Promise<MediaResult>;
}
