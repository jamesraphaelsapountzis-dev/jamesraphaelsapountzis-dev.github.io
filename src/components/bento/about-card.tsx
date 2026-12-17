import { about } from "@/content/site";
import { TileDiv } from "./tile";

export function AboutCard() {
  return (
    <TileDiv id="about" className="flex-[1_1_0%]">
      <div className="head">
        <b>About</b>
      </div>
      {/* Centred in the space under the title, like the Let's talk button. */}
      <div className="flex flex-1 flex-col justify-center py-4">
        <p className="about m-0">
          {about.lead} <span className="text-muted-foreground">{about.rest}</span>
        </p>
      </div>
    </TileDiv>
  );
}
