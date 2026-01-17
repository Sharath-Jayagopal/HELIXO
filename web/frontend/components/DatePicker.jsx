import { Box, Label } from "@shopify/polaris";
import "./DatePicker.css";

import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { useState } from "react";

const MDatePicker = ({ date, setDate, label }) => {
  return (
    <Box minWidth={255}>
      <Label>{label}</Label>
      <DatePicker selected={date} onChange={(currDate) => setDate(currDate)} />
    </Box>
  );
};

export default MDatePicker;
