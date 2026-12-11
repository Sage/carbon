import React from "react";
import Profile, { ProfileProps } from "./profile.component";
import Box from "../box";

const lightGreyBackground: React.CSSProperties = {
  width: "300px",
  backgroundColor: "rgb(215, 215, 215)",
};

const blackBackground: React.CSSProperties = {
  borderRadius: "var(--global-radius-container-l)",
  padding: "var(--global-space-layout-2-xs)",
  width: "190px",
  height: "50px",
  display: "flex",
  backgroundColor: "rgb(0, 0, 0)",
};

type ProfileVariant = NonNullable<ProfileProps["variant"]>;

const PROFILE_VARIANTS: ProfileVariant[] = [
  "black",
  "blue",
  "teal",
  "green",
  "lime",
  "orange",
  "red",
  "pink",
  "purple",
  "slate",
  "gray",
];

export default {
  id: "profile-test",
  title: "Components/Profile/Test",
  component: Profile,
  parameters: {
    info: { disable: true },
    chromatic: {
      disableSnapshot: true,
    },
    themeProvider: { chromatic: { theme: "sage" } },
  },
};

export const DefaultStory = ({ ...args }: ProfileProps) => (
  <Profile {...args} />
);
DefaultStory.args = {
  email: "johnsmith@sage.com",
  initials: "JS",
  size: "S",
  name: "John Smith",
  text: "Some other text about John here",
};

export const WithLongText = ({ ...args }) => {
  return (
    <div style={lightGreyBackground}>
      <Profile
        email="thisisamuchlongeremailaddresswhichexistsinordertotryandforcewrapping@email.com"
        initials="JD"
        name="Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor"
        text="+33 657 22 34 71"
        {...args}
      />
    </div>
  );
};

export const ChromaticSnapshotsStory = () => (
  <Box display="flex" flexDirection="column" gap={3}>
    {/* Dark background - deprecated prop, kept for regression testing only */}
    <div style={blackBackground}>
      <Profile
        darkBackground
        email="email@email.com"
        initials="JD"
        name="John Doe"
        text="+33 657 22 34 71"
      />
    </div>

    {/* With src image */}
    <Profile
      email="email@email.com"
      initials="JD"
      name="John Doe"
      text="+33 657 22 34 71"
      src="https://avataaars.io/?avatarStyle=Transparent&topType=LongHairStraight&accessoriesType=Blank&hairColor=BrownDark&facialHairType=Blank&clotheType=BlazerShirt&eyeType=Default&eyebrowType=Default&mouthType=Default&skinColor=Light"
    />

    {/* All sizes */}
    <Box display="flex" flexDirection="column" gap={2}>
      {(["XS", "S", "M", "ML", "L", "XL", "XXL"] as const).map((size) => (
        <Profile
          key={size}
          email="email@email.com"
          initials="JD"
          name="John Doe"
          text="+33 657 22 34 71"
          size={size}
        />
      ))}
    </Box>

    {/* With margin */}
    <Box display="flex" alignItems="baseline">
      <Profile
        m={2}
        size="XS"
        email="email@email.com"
        initials="JD"
        name="John Doe"
        text="+33 657 22 34 71"
      />
      <Profile
        m={3}
        size="S"
        email="email@email.com"
        initials="JD"
        name="John Doe"
        text="+33 657 22 34 71"
      />
      <Profile
        m="50px"
        size="XL"
        email="email@email.com"
        initials="JD"
        name="John Doe"
        text="+33 657 22 34 71"
      />
    </Box>

    {/* Variant color swatches */}
    <Box display="flex" gap={2} flexDirection="column">
      {PROFILE_VARIANTS.map((variant) => (
        <Profile
          key={variant}
          email="email@email.com"
          initials="JD"
          name="John Doe"
          text="+33 657 22 34 71"
          variant={variant}
        />
      ))}
    </Box>

    {/* Custom portrait background colors - deprecated prop, kept for regression testing only */}
    <Box display="flex" gap={2} flexDirection="column">
      <Profile
        email="john@thefamilydoe.com"
        initials="JD"
        name="John Doe"
        text="+33 657 22 34 71"
        backgroundColor="#FF0000"
      />
      <Profile
        email="jane@thefamilydoe.com"
        initials="JD"
        name="Jane Doe"
        text="+33 657 22 34 72"
        backgroundColor="#0000FF"
      />
    </Box>

    {/* Custom portrait foreground colors - deprecated prop, kept for regression testing only */}
    <Box display="flex" gap={2} flexDirection="column">
      <Profile
        email="john@thefamilydoe.com"
        initials="JD"
        name="John Doe"
        text="+33 657 22 34 71"
        backgroundColor="#AA00FF"
        foregroundColor="#FFFF99"
      />
      <Profile
        email="jane@thefamilydoe.com"
        initials="JD"
        name="Jane Doe"
        text="+33 657 22 34 72"
        backgroundColor="#0000FF"
        foregroundColor="#FFBB00"
      />
    </Box>
  </Box>
);
ChromaticSnapshotsStory.storyName = "Chromatic Snapshots Story";
ChromaticSnapshotsStory.parameters = {
  chromatic: { disableSnapshot: false },
};
