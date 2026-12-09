import styled from "styled-components";

export const Page = styled.div`
  color: var(--page-txt-default);
  background: var(--page-bg-alt);
  line-height: 1.6;

  a {
    text-underline-offset: 4px;
  }
  a:focus-visible {
    outline: 3px solid var(--focus-borderalt);
    outline-offset: 4px;
  }
`;

export const Container = styled.div`
  box-sizing: border-box;
  width: min(1200px, 100%);
  margin: 0 auto;
  padding-inline: clamp(20px, 5vw, 64px);
`;

export const Hero = styled.header`
  background: var(--colorsUtilityYin100);
  color: var(--colorsUtilityYang100);
  padding-bottom: clamp(48px, 7vw, 88px);
  border-bottom: 5px solid var(--colorsLogo);

  > div > p:last-child {
    margin-top: 24px;
    color: var(--colorsUtilityYang080);
    font-size: 14px;
  }
`;

export const Masthead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding-block: 28px;
  margin-bottom: clamp(24px, 4vw, 48px);

  @media (max-width: 520px) {
    flex-wrap: wrap;
  }
`;

export const Wordmark = styled.div`
  display: inline-flex;
  align-items: baseline;
  gap: 10px;
  font-size: 26px;
  font-weight: 700;
  letter-spacing: -1px;
  span {
    color: var(--colorsLogo);
  }
`;

export const Eyebrow = styled.p`
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.6px;
  margin-bottom: 16px !important;
`;

export const HeroHeading = styled.h1`
  margin: 0;
  font-size: clamp(38px, 5.5vw, 72px);
  line-height: 1.08;
  letter-spacing: -2px;
  font-weight: 700;
  span {
    color: var(--colorsLogo);
  }
`;

export const HeroCopy = styled.p`
  max-width: 620px;
  font-size: clamp(17px, 2vw, 21px);
  margin-block: 28px 32px !important;
`;

export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-top: 24px;
`;

export const Section = styled.section<{ $muted?: boolean }>`
  padding-block: clamp(40px, 6vw, 72px);
  background: ${({ $muted }) =>
    $muted ? "var(--page-bg-default)" : "var(--page-bg-alt)"};
  scroll-margin-top: 24px;
  p {
    max-width: 680px;
  }
  > div > p:last-child {
    margin-top: 16px;
    font-size: 13px;
  }
`;

export const SectionHeading = styled.h2`
  font-size: clamp(26px, 3.2vw, 38px);
  line-height: 1.2;
  letter-spacing: -1px;
  margin-bottom: 20px !important;
`;

export const Introduction = styled.div`
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 36px;
  align-items: center;
  margin-bottom: 32px;
  @media (max-width: 800px) {
    grid-template-columns: 1fr;
    gap: 4px;
  }
`;

export const ComponentGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  margin-top: 32px;
  @media (max-width: 800px) {
    grid-template-columns: 1fr;
  }
`;

export const ComponentCard = styled.article`
  display: flex;
  flex-direction: column;
  padding: 28px;
  background: var(--container-standard-bg-default);
  border: 1px solid var(--container-standard-border-default);
  border-radius: var(--borderRadius200);
  > h3 {
    margin-top: 0;
    font-size: 20px;
    line-height: 1.3;
    margin-bottom: 12px;
  }
  > p {
    font-size: 15px;
    margin-bottom: 24px;
  }
`;

export const ComponentPreview = styled.div`
  min-width: 0;
  min-height: 220px;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin-block: 8px 24px;
`;

export const PreviewActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
`;

export const MeetingForm = styled.form`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

export const ProfileLayout = styled.div`
  width: 100%;
  display: grid;
  gap: 16px;
`;

export const ProfileHeader = styled.div`
  min-height: 60px;
  display: grid;
  grid-template-columns: 56px minmax(0, 1fr);
  gap: 16px;
  align-items: center;
`;

export const ProfileLines = styled.div`
  min-width: 0;
  display: grid;
  gap: 4px;
`;

export const ProfileLine = styled.div`
  min-width: 0;
  margin: 0;
  min-height: 24px;
  display: grid;
  align-items: center;
`;

export const ProfileDetails = styled.dl`
  display: grid;
  grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
  gap: 12px 16px;
  margin: 0;
`;

export const CodeSection = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: center;
  gap: 32px;
  min-width: 0;
  > * {
    min-width: 0;
  }
  > div > p {
    margin-bottom: 24px;
  }
  @media (max-width: 800px) {
    grid-template-columns: 1fr;
    gap: 24px;
  }
`;

export const CodeBlock = styled.figure`
  margin: 0;
  background: var(--colorsUtilityYin090);
  color: var(--colorsUtilityYang100);
  border-radius: var(--borderRadius200);
  overflow: hidden;
  > figcaption,
  > h3 {
    margin: 0;
    padding: 16px 24px;
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 1.4px;
    border-bottom: 1px solid var(--colorsUtilityYang030);
  }
  > h3 {
    border-top: 1px solid var(--colorsUtilityYang030);
  }
`;

export const Footer = styled.footer`
  padding-block: 28px;
  border-top: 1px solid var(--container-standard-border-default);
  font-size: 12px;
  > div {
    display: flex;
    flex-wrap: wrap;
    gap: 20px;
    align-items: center;
    justify-content: space-between;
  }
  a {
    color: var(--link-typical-label-default);
  }
  img {
    display: block;
  }
`;
