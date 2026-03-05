import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import DocumentEditor from "@/components/DocumentEditor";

const App: React.FC = () => (
  <Router>
    <Routes>
      <Route path="/" element={<DocumentEditor />} />
      <Route path="/sheet/:documentId?" element={<DocumentEditor />} />
    </Routes>
  </Router>
);

export default App;
