import React, { useState } from "react";
import CarbonProvider from "../../carbon-provider";
import { Menu, MenuItem } from "..";
import MenuFullscreen from ".";

const StatefulItem = ({ name }: { name: string }) => {
  const [count, setCount] = useState(0);
  return (
    <MenuItem onClick={() => setCount((value) => value + 1)}>
      {name} - {count}
    </MenuItem>
  );
};

const DynamicMenuFullscreen = ({ names }: { names: string[] }) => (
  <CarbonProvider>
    <Menu>
      <MenuFullscreen isOpen onClose={() => {}}>
        {names.map((name) => (
          <StatefulItem key={name} name={name} />
        ))}
      </MenuFullscreen>
    </Menu>
  </CarbonProvider>
);

export default DynamicMenuFullscreen;
