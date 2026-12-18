import styled from "styled-components";

const Page = styled.div`
  background: #f7f8f5;
  color: #17221b;
  font-family: inherit;
  overflow: hidden;
  * {
    box-sizing: border-box;
  }
  .shell {
    max-width: 1600px;
    margin: auto;
  }
  .topbar {
    height: 82px;
    padding: 0 7%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid #dce2da;
  }
  .brand,
  .footer-brand {
    display: flex;
    align-items: center;
    gap: 18px;
    text-decoration: none;
    font-size: 18px;
    font-weight: 700;
    letter-spacing: -0.04em;
  }
  .brand img,
  .footer-brand img {
    width: 47px;
    height: 26px;
  }
  .brand {
    color: inherit;
  }
  .brand-divider {
    width: 1px;
    height: 24px;
    background: #c5cec3;
  }
  nav,
  .footer-links {
    display: flex;
    gap: 30px;
    align-items: center;
  }
  .hero {
    min-height: 600px;
    display: grid;
    grid-template-columns: 1.05fr 0.95fr;
    align-items: center;
    padding: 70px 7% 80px;
    gap: 40px;
  }
  .hero-copy {
    position: relative;
    z-index: 1;
    min-width: 0;
  }
  .eyebrow {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.13em;
    line-height: 1.5;
    margin: 0 0 26px;
  }
  .status-dot {
    display: inline-block;
    background: var(--button-typical-primary-bg-default);
    width: 8px;
    height: 8px;
    border-radius: 50%;
    margin-right: 8px;
  }
  h1,
  h2,
  h3,
  p {
    margin-top: 0;
  }
  h1,
  h2 {
    letter-spacing: -0.055em;
    font-weight: 700;
  }
  h1 {
    font-size: clamp(58px, 6.5vw, 100px);
    line-height: 0.99;
    max-width: 720px;
    margin-bottom: 28px;
  }
  h1 em,
  h2 em {
    font-style: normal;
    color: var(--button-typical-primary-bg-default);
  }
  .hero-description,
  .showcase-copy > p:not(.eyebrow) {
    color: #4c5b51;
    font-size: 18px;
    line-height: 1.6;
    max-width: 480px;
  }
  .hero-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 34px;
  }
  .hero-note {
    color: #647268;
    font-size: 12px;
    margin: 45px 0 0;
  }
  .hero-note span {
    color: #a8b5a9;
    margin: 0 9px;
  }
  .hero-logo {
    min-height: 460px;
    display: grid;
    place-items: center;
  }
  .hero-logo img {
    display: block;
    width: min(200px, 100%);
    height: auto;
    filter: drop-shadow(0 18px 18px rgba(23, 34, 27, 0.18));
  }
  .section {
    padding: 105px 7%;
  }
  .intro {
    border-top: 1px solid #dce2da;
    display: grid;
    grid-template-columns: 1.2fr 0.8fr;
    gap: 60px;
    align-items: end;
  }
  h2 {
    font-size: clamp(38px, 4.3vw, 62px);
    line-height: 1.08;
    margin-bottom: 0;
  }
  .intro > p,
  .principles-heading > p {
    color: #526057;
    font-size: 17px;
    line-height: 1.65;
    max-width: 420px;
    margin: 0;
  }
  .showcase {
    background: #1b1b1b;
    color: #fff;
  }
  .showcase h2 {
    margin-bottom: 26px;
  }
  .showcase h2 em {
    color: var(--button-typical-primary-inverse-bg-default);
  }
  .showcase-copy > p:not(.eyebrow) {
    color: #fff;
  }
  .component-gallery {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    border: 1px solid #4c5550;
    border-radius: 12px;
    margin-top: 56px;
    gap: 1px;
    background: #4c5550;
  }
  .gallery-item {
    display: flex;
    flex-direction: column;
    min-width: 0;
    padding: 20px;
    background: #1b1b1b;
  }
  .gallery-item:focus-within {
    position: relative;
    z-index: 1;
  }
  .gallery-panel {
    display: flex;
    flex-direction: column;
    flex: 1;
    background: #fff;
    color: #17221b;
    border-radius: 8px;
    padding: 12px;
  }
  .gallery-surface {
    flex: 1;
    min-height: 200px;
    padding: 24px 12px 12px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .gallery-surface > div {
    width: 100%;
  }
  .gallery-surface p {
    margin: 8px 0 16px;
  }
  .gallery-table {
    padding: 12px;
  }
  .gallery-item h3 {
    font-size: 14px;
    margin: 18px 0 0;
  }
  .principles-heading {
    display: flex;
    justify-content: space-between;
    align-items: end;
    gap: 40px;
  }
  .principle-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 40px;
    margin-top: 65px;
  }
  .principle-grid article {
    border-top: 1px solid #a9b8a9;
    padding-top: 22px;
  }
  .principle-grid article > span {
    color: var(--button-typical-primary-bg-default);
    font-size: 12px;
    font-weight: 700;
  }
  .principle-grid h3 {
    font-size: 21px;
    letter-spacing: -0.03em;
    margin: 44px 0 12px;
  }
  .principle-grid p {
    color: #526057;
    font-size: 15px;
    line-height: 1.6;
    max-width: 300px;
    margin: 0;
  }
  .closing {
    background: #000000;
    color: #fff;
    padding: 85px 7%;
    display: flex;
    justify-content: space-between;
    align-items: end;
    gap: 30px;
  }
  .closing .eyebrow {
    color: var(--button-typical-primary-inverse-bg-default);
  }
  .closing h2 span {
    color: var(--button-typical-primary-inverse-bg-default);
  }
  .closing p:last-child {
    color: #d0dfd1;
    margin: 18px 0 0;
  }
  footer {
    background: #000000;
    color: #d0dfd1;
    border-top: 1px solid #415648;
    padding: 30px 7%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
  }
  footer p {
    font-size: 12px;
    margin: 0;
  }
  .footer-brand {
    color: #fff;
  }
  @media (max-width: 800px) {
    .hero {
      grid-template-columns: minmax(0, 1fr);
      padding-top: 75px;
      gap: 10px;
    }
    .hero-logo {
      min-height: 280px;
    }
    .intro {
      grid-template-columns: 1fr;
      gap: 35px;
    }
    .component-gallery {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .principles-heading {
      display: block;
    }
    .principles-heading > p {
      margin-top: 24px;
    }
    .section {
      padding-top: 75px;
      padding-bottom: 75px;
    }
    footer {
      flex-wrap: wrap;
    }
  }
  @media (max-width: 520px) {
    .topbar {
      height: 72px;
    }
    nav {
      gap: 16px;
    }
    nav a {
      font-size: 12px;
    }
    .hero {
      padding-top: 58px;
      padding-bottom: 45px;
    }
    h1 {
      font-size: clamp(40px, 14vw, 55px);
      overflow-wrap: anywhere;
    }
    .hero-actions > a {
      flex: 1 1 100%;
    }
    .principle-grid {
      grid-template-columns: 1fr;
      gap: 30px;
      margin-top: 45px;
    }
    .principle-grid h3 {
      margin-top: 20px;
    }
    .component-gallery {
      grid-template-columns: 1fr;
    }
    .closing {
      align-items: start;
      flex-direction: column;
    }
    footer {
      align-items: start;
      flex-direction: column;
    }
  }
`;

export default Page;
