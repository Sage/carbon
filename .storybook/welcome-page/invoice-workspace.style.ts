import styled from "styled-components";

export const Workspace = styled.section`
  border: 1px solid var(--container-standard-border-default);
  border-radius: var(--borderRadius200);
  overflow: hidden;
  background: var(--container-standard-bg-default);
  box-shadow: var(--global-depth-lvl2);
  min-width: 0;
`;

export const WorkspaceBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 24px;
  background: var(--container-standard-bg-alt);
  border-bottom: 1px solid var(--container-standard-border-default);
  font-size: 13px;
  > span:first-child {
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 10px;
  }
`;

export const WorkspaceContent = styled.div`
  padding: clamp(16px, 3vw, 32px);
`;

export const WorkspaceHeading = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 24px;
`;

export const Metrics = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin: 0 0 28px;
  gap: 16px;
  dl {
    margin: 0;
  }
  dt {
    font-size: 13px;
    font-weight: 500;
  }
  dd {
    margin: 4px 0;
    font-size: clamp(21px, 3vw, 30px);
    letter-spacing: -0.6px;
    font-weight: 700;
  }
  small {
    display: block;
    font-size: 12px;
    font-weight: 400;
    letter-spacing: 0;
    line-height: 1.5;
  }
  @media (max-width: 520px) {
    grid-template-columns: 1fr;
  }
`;

export const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  margin-block: 20px;
  > div:first-child {
    width: 240px;
    max-width: 100%;
  }
`;

export const Filters = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

export const TableViewport = styled.div`
  min-width: 0;
  table {
    min-width: 640px;
  }
`;

export const WorkspaceFooter = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 12px;
  margin-top: 20px;
  font-size: 12px;
  a {
    color: var(--link-typical-label-default);
  }
`;

export const FormFields = styled.div`
  display: grid;
  gap: 24px;
  margin-block: 24px;
`;

export const InvoiceDetails = styled.dl`
  color: var(--container-standard-txt-default);
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-block: 24px;
  dt {
    font-size: 14px;
  }
  dd {
    margin: 4px 0 0;
    font-weight: 700;
  }
`;
