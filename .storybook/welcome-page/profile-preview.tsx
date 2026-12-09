import React, { useState } from "react";
import Switch from "../../src/components/switch";
import Divider from "../../src/components/divider";
import Link from "../../src/components/link";
import Portrait from "../../src/components/portrait";
import Skeleton from "../../src/components/skeleton";
import { Tile } from "../../src/components/tile";
import Typography from "../../src/components/typography";
import {
  ComponentCard,
  ComponentPreview,
  PreviewActions,
  ProfileLayout,
  ProfileHeader,
  ProfileLines,
  ProfileLine,
  ProfileDetails,
} from "./welcome.style";

const avatar =
  "https://avataaars.io/?avatarStyle=Transparent&topType=LongHairStraight&accessoriesType=Blank&hairColor=BrownDark&facialHairType=Blank&clotheType=BlazerShirt&eyeType=Default&eyebrowType=Default&mouthType=Default&skinColor=Light";

const details = [
  { label: "Company", value: "Example Co." },
  { label: "Team", value: "Design" },
  { label: "Office", value: "London" },
  { label: "Hours", value: "Full time" },
];

const ProfilePreview = () => {
  const [loading, setLoading] = useState(true);

  return (
    <ComponentCard aria-labelledby="welcome-skeleton-heading">
      <h3 id="welcome-skeleton-heading">From loading to loaded.</h3>
      <p>
        Compare a fictional profile’s Skeleton with its finished state, built
        with Portrait and Typography.
      </p>
      <PreviewActions>
        <Switch
          label="Finished loading"
          size="small"
          labelInline
          checked={!loading}
          onChange={(event) => setLoading(!event.target.checked)}
        />
        <Typography as="span" m={0} screenReaderOnly aria-live="polite">
          {loading ? "Skeleton preview" : "Finished profile"}
        </Typography>
      </PreviewActions>
      <ComponentPreview id="welcome-profile-preview">
        <Tile p={3}>
          <ProfileLayout aria-hidden={loading || undefined}>
            <ProfileHeader>
              {loading ? (
                <Skeleton
                  lines={[{ height: "56px", width: "56px", shape: "circle" }]}
                />
              ) : (
                <Portrait src={avatar} alt="" initials="JD" size="ML" />
              )}
              <ProfileLines>
                <ProfileLine>
                  {loading ? (
                    <Skeleton
                      lines={[{ height: "16px", width: "min(112px, 100%)" }]}
                    />
                  ) : (
                    <Typography m={0} weight="medium">
                      Jane Doe
                    </Typography>
                  )}
                </ProfileLine>
                <ProfileLine>
                  {loading ? (
                    <Skeleton
                      lines={[{ height: "16px", width: "min(80px, 100%)" }]}
                    />
                  ) : (
                    <Typography m={0} color="subtle">
                      Designer
                    </Typography>
                  )}
                </ProfileLine>
              </ProfileLines>
            </ProfileHeader>
            <Divider type="horizontal" mx={0} my={0} aria-hidden />
            <ProfileDetails>
              {details.map(({ label, value }) => (
                <React.Fragment key={label}>
                  <ProfileLine as="dt">
                    {loading ? (
                      <Skeleton
                        lines={[{ height: "16px", width: "min(64px, 100%)" }]}
                      />
                    ) : (
                      <Typography m={0} color="subtle">
                        {label}
                      </Typography>
                    )}
                  </ProfileLine>
                  <ProfileLine as="dd">
                    {loading ? (
                      <Skeleton lines={[{ height: "16px", width: "80%" }]} />
                    ) : (
                      <Typography m={0}>{value}</Typography>
                    )}
                  </ProfileLine>
                </React.Fragment>
              ))}
            </ProfileDetails>
            <Divider type="horizontal" mx={0} my={0} aria-hidden />
            <ProfileLines>
              <ProfileLine>
                {loading ? (
                  <Skeleton
                    lines={[{ height: "16px", width: "min(64px, 100%)" }]}
                  />
                ) : (
                  <Typography m={0} color="subtle">
                    Email
                  </Typography>
                )}
              </ProfileLine>
              <ProfileLine>
                {loading ? (
                  <Skeleton
                    lines={[{ height: "16px", width: "min(160px, 100%)" }]}
                  />
                ) : (
                  <Link href="mailto:jane@example.com">jane@example.com</Link>
                )}
              </ProfileLine>
            </ProfileLines>
          </ProfileLayout>
        </Tile>
      </ComponentPreview>
      <PreviewActions>
        <Link href="./?path=/docs/skeleton--docs" target="_top">
          Explore Skeleton
        </Link>
        <Link href="./?path=/docs/portrait--docs" target="_top">
          Portrait
        </Link>
        <Link href="./?path=/docs/typography--docs" target="_top">
          Typography
        </Link>
      </PreviewActions>
    </ComponentCard>
  );
};

export default ProfilePreview;
