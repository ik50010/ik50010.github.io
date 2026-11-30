// Functions for reading and writing files
"use strict";

function doNewTheorem() {
  doEntryDialog(null, null);
}

function doReviseTheorem() {
  var proofData = getData(mainProof);
  var prem = proofData.premises;
  var l = prem.length;
  var currPrem = [];
  var i;
  for (i = 0; i < l; i++) {
    currPrem.push(cloneFormWithText(prem[i][0]));
  }
  doEntryDialog(currPrem, cloneFormWithText(getConclusion()[0]));
}

function doEntryDialog(currPrem, currConc) {
  var entryDialog;
  var mathField;
  var hypList, hypListWidth;
  var conc, concFormWithText;
  var addHypButton, cutHypButton, setConcButton, OKButton, cancelButton, OKCancelPanel;
  var selectedHyp = null;

  function fixButtons() {
    addHypButton.disabled = (mathField.childNodes.length == 0);
    setConcButton.disabled = addHypButton.disabled;
    cutHypButton.disabled = (selectedHyp == null);
    OKButton.disabled = (concFormWithText == null);
  }

  function selectHyp(e) {
    if (selectedHyp != null) {
      selectedHyp.classList.remove("selected");
    }
    selectedHyp = e;
    e.classList.add("selected");
    if (mathField.childNodes.length == 0) {
      mathField.innerHTML = textToHTML(getData(e).formWithText.theText, false);
    }
    fixButtons();
    mathField.focus();
  }

  function doAddHyp() {
    var form = parse(mathField, bool);
    if (form == null) {
      return;
    }
    installHyp({theForm: form, theText: form.toText()});
    removeAllInput(mathField);
    fixButtons();
    mathField.focus();
  }

  function installHyp(fwt) {
    var elem = textToElem(fwt.theText, "DIV", false);
    var hypData = makeData(elem);
    hypData.formWithText = fwt;
    elem.onclick = function() {selectHyp(this)};
    elem.classList.add("list-element");
    elem.style.width = hypListWidth + "px";
    elem.style.height = (lineHeight + 0.1) + "em";
    hypList.appendChild(elem);
  }

  function doCutHyp() {
    hypList.removeChild(selectedHyp);
    selectedHyp = null;
    fixButtons();
    mathField.focus();
  }

  function doSetConc() {
    var form = parse(mathField, bool);
    if (form == null) {
      return;
    }
    installConc({theForm: form, theText: form.toText()});
    removeAllInput(mathField);
    fixButtons();
    mathField.focus();
  }

  function installConc(fwt) {
    conc.innerHTML = textToHTML(fwt.theText, true);
    concFormWithText = fwt;
  }

  function concClicked() {
    if ((mathField.childNodes.length == 0) && (concFormWithText != null)) {
      mathField.innerHTML = textToHTML(concFormWithText.theText, false);
    }
    fixButtons();
    mathField.focus();
  }

  function setUpProof() {
    hideDialog();
    var premises = [];
    var defined = [];
    var fwt;
    var premElems = hypList.childNodes;
    var numprem = premElems.length;
    var i;
    for (i = 0; i < numprem; i++) {
      fwt = getData(premElems[i]).formWithText;
      premises.push([fwt]);
      fwt.theForm.addVars(defined, true);
    }
    concFormWithText.theForm.addVars(defined, true);
    var conclusion = [concFormWithText];
    var thmString = "<b>Theorem.</b> ";
    if (numprem > 0) {
      thmString = addStmntListHTML(thmString + "Suppose ", premises) + ". Then ";
    }
    thmString += textToElemHTML(concFormWithText.theText, "span", true) + ".<br><b>Proof:</b>";
    var newProof = makeProof(defined, premises, "", 0);
    newProof.appendChild(makeGoalGap(defined.slice(0), premises.slice(0), conclusion));  // slice(0) copies the array.
    installProof(thmString, newProof);
  }
  
  entryDialog = makeDialog(42);
  entryDialog.appendChild(mathPal);
  entryDialog.appendChild(makeTextPane("Enter hypotheses and conclusion here:", 0.66, 0.33));
  mathField = makeMathField();
  entryDialog.appendChild(mathField);
  var d = document.createElement("DIV");
  d.className = "tableGrid";
  d.style.gridTemplateColumns = "max-content auto";
  d.style.justifyContent = "stretch";
  d.style.margin = "0.66em 0em";
  var d2 = document.createElement("DIV");
  addHypButton = makeButton("Add Hypothesis");
  addHypButton.onclick = doAddHyp;
  cutHypButton = makeButton("Cut Hypothesis");
  cutHypButton.onclick = doCutHyp;
  d2.appendChild(addHypButton);
  d2.appendChild(document.createElement("BR"));
  d2.appendChild(document.createElement("BR"));
  d2.appendChild(cutHypButton);
  d.appendChild(d2);
  d2 = document.createElement("DIV");
  d2.appendChild(document.createTextNode("Hypotheses:"));
  hypList = document.createElement("DIV");
  hypList.className = "list-pane";
  hypList.style.height = (6 * (lineHeight + 0.1)) + "em";
  d2.appendChild(hypList);
  d.appendChild(d2);
  d2 = document.createElement("DIV");
  setConcButton = makeButton("Set Conclusion");
  setConcButton.onclick = doSetConc;
  d2.appendChild(setConcButton);
  d.appendChild(d2);
  d2 = document.createElement("DIV");
  d2.appendChild(document.createTextNode("Conclusion:"));
  conc = document.createElement("DIV");
  conc.className = "formula";
  conc.style.height = (2 * lineHeight) + "em";
  conc.style.overflow = "hidden";
  conc.onclick = concClicked;
  d2.appendChild(conc);
  d.appendChild(d2);
  entryDialog.appendChild(d);
  OKCancelPanel = makeButtonPanel(["OK", "Cancel"]);
  OKButton = OKCancelPanel.firstChild;
  cancelButton = OKButton.nextSibling;
  entryDialog.appendChild(OKCancelPanel);
  cancelButton.onclick = function() {hideDialog()};
  OKButton.onclick = setUpProof;
  mathField.oninput = fixButtons;
  if (currPrem != null) {
    var i;
    for (i = 0; i < currPrem.length; i++) {
      installHyp(currPrem[i]);
    }
    installConc(currConc);
  } else {
    concFormWithText = null;
  }
  fixButtons();
  showDialog(entryDialog, OKButton, true);
  mathField.focus();
  hypListWidth = hypList.clientWidth;
}

function doSave() {
  if (mainProof == null) {
    return;
  }
  var myFile, myURL, s, i, j, data, stmntList;

  function findStmnts(steps) {
    var i, stepData;
    var nextStep = steps.firstChild;
    do {
      stepData = getData(nextStep);
      if (stepData.kind == inference) {
        if (stepData.inferred != null) {
          addSetToSet(stmntList, stepData.inferred);
        }
        if (stepData.subproofs != noSubproofs) {
          var c = nextStep.childNodes;
          var proofRange = getProofRange(nextStep);
          for (i = proofRange.first; i <= proofRange.last; i++) {
            var subpf = c[i];
            var pfData = getData(subpf);
            if (pfData.premises != null) {
              addSetToSet(stmntList, pfData.premises);
            }
            findStmnts(subpf.lastChild);
          }
        }
      } else if (stepData.kind == goalGap) {
        var theGoal = getGoal(nextStep);
        if (theGoal != null) {
          addElemToSet(stmntList, theGoal);
        }
      }
      nextStep = nextStep.nextSibling;
    } while (nextStep != null);
  }

  function addNumList(list) {
    if (list == null) {
      s += "-\n";
      return;
    }
    if (list.length == 0) {
      s+= "\n";
      return;
    }
    s += list[0].toString();
    var i;
    for (i = 1; i < list.length; i++) {
      s += ("," + list[i].toString());
    }
    s += "\n";
  }

  function addStmntList(list) {
    if (list == null) {
      s += "-\n";
      return;
    }
    if (list.length == 0) {
      s += "\n";
      return;
    }
    s += stmntList.indexOf(list[0]).toString();
    var i;
    for (i = 1; i < list.length; i++) {
      s += ("," + stmntList.indexOf(list[i]).toString());
    }
    s += "\n";
  }

  function addGGPane(thePane) {
    var theStmnt = getData(thePane).theStmnt;
    if (theStmnt == null) {
      s += "C\n";
      return;
    }
    s += (stmntList.indexOf(theStmnt).toString() + "\n");
    var varPane = thePane.firstChild;
    s += getData(varPane).variant.toString();
    varPane = varPane.nextSibling;
    while (varPane != null) {
      s += ("," + getData(varPane).variant.toString());
      varPane = varPane.nextSibling;
    }
    s += "\n";
  }

  function addSteps(stepsPane) {
    var i, c;
    var nextStep = stepsPane.firstChild;
    do {
      var stepData = getData(nextStep);
      s += (stepData.kind.toString() + "\n");
      addNumList(stepData.defined);
      if (stepData.kind == inference) {
        addStmntList(stepData.used);
        addStmntList(stepData.inferred);
        var subproofs = stepData.subproofs;
        s += (subproofs.toString() + "\n");
        if (subproofs == subproofsFirst) {
          s += (nextStep.lastChild.innerHTML + "\n");
        } else {
          s += (nextStep.firstChild.innerHTML + "\n");
        }
        if (subproofs != noSubproofs) {
          c = nextStep.childNodes;
          var proofRange = getProofRange(nextStep);
          for (i = proofRange.first; i <= proofRange.last; i++) {
            var subpf = c[i];
            var subpfData = getData(subpf);
            addNumList(subpfData.defined);
            addStmntList(subpfData.premises);
            s += (subpfData.casePrefix + "\n" + subpfData.lemmaDepth.toString() + "\n");
            var showHide = subpf.firstChild;
            var introPane = showHide.nextSibling;
            var dotsPane = introPane.nextSibling;
            s += (introPane.innerHTML + "\n" + dotsPane.innerHTML + "\n");
            s += (showHide.classList.contains("complete") ? "1\n" : "0\n");
            s += (dotsPane.classList.contains("hide") ? "0\n" : "1\n");
            addSteps(dotsPane.nextSibling);
          }
        }
        s += "</inf>\n";
      } else {
        var detailsPane = nextStep.firstChild.lastChild;
        s += (detailsPane.previousSibling.innerHTML + "\n");
        s += (detailsPane.classList.contains("hide") ? "1\n" : "0\n");
        if (stepData.kind == goalGap) {
          addGGPane(detailsPane.lastChild);
        } else if (stepData.kind == defineGoalGap) {
          s += (getData(detailsPane.lastChild).toDef.toString() + "\n");
        }
        var numG = numGivens(stepData.kind, detailsPane);
        c = detailsPane.childNodes;
        for (i = 1; i <= numG; i++) {
          addGGPane(c[i]);
        }
        s += "</gap>\n";
      }
      nextStep = nextStep.nextSibling;
    } while (nextStep != null);
    s += "</proof>\n";
  }

  data = getData(mainProof);
  stmntList = data.premises.slice(0);
  findStmnts(mainProof);
  s = "";
  for (i = 0; i < stmntList.length; i++) {
    var theStmnt = stmntList[i];
    for (j = 0; j < theStmnt.length; j++) {
      s += theStmnt[j].theText + "\n";
    }
    s += "</stmnt>\n";
  }
  s += "</stmntList>\n";
  s += document.getElementById("theorem").innerHTML + "\n";
  addNumList(data.defined);
  addStmntList(data.premises);
  addSteps(mainProof);
  myFile = new Blob([s], {type: "text/plain"}); // maybe add:  endings: "native" 
  myURL = URL.createObjectURL(myFile);

  var anchor = document.createElement("A");
  anchor.href = myURL;
  anchor.download = "PDProof.txt";
  anchor.click();
  URL.revokeObjectURL(myURL);

/* // Alternative method.  Works in Safari but not Firefox or Chrome
  var newWindow = window.open(myURL);
  URL.revokeObjectURL(myURL);
  newWindow.alert("Click OK and then use your browser's Save command to save the contents of this window in a file.");
  */

}

function doOpen() {
  var okButton, fileInput, theoremHTML, newProof;

  function startRead() {
    var reader = new FileReader();
    reader.readAsText(fileInput.files[0]);
    reader.onload = function() {readFile(reader.result)};
  }
  
  function readFile(result) {
    var stmntList = [];
    var line, stmnt, numStmnt;
    const maxVar = 52051;
  
    function nextLine() {
      var i = result.indexOf("\n");
      if (i == -1) {
        throw "File ended unexpectedly.";
      } else {
        line = result.substring(0, i);
        result = result.substring(i + 1);
      }
    }

    function getNum(str, max) {
      var n = parseInt(str);
      if ((0 <= n) && (n <= max)) {
        return n;
      }
      throw "Illegal number: " + n + " is not between 0 and " + max + ".";
    }

    function getNumList(max) {
      if (line == "-") {
        return null;
      }
      var result = [];
      if (line == "") {
        return result;
      }
      var i = line.indexOf(",");
      while (i != -1) {
        result.push(getNum(line.substring(0, i), max));
        line = line.substring(i + 1);
        i = line.indexOf(",");
      }
      result.push(getNum(line, max));
      return result;
    }

    function getStmntList() {
      function getStmnt(str) {
        var n = parseInt(str);
        if (!((0 <= n) && (n <= numStmnt))) {
          throw "Illegal statement number: " + n + ".";
        }
        return stmntList[n];
      }

      if (line == "-") {
        return null;
      }
      var result = [];
      if (line == "") {
        return result;
      }
      var i = line.indexOf(",");
      while (i != -1) {
        result.push(getStmnt(line.substring(0, i)));
        line = line.substring(i + 1);
        i = line.indexOf(",");
      }
      result.push(getStmnt(line));
      return result;
    }

    function getGGPane(paneKind) {
      if (line == "C") {
        return makeGGPane(goal, null);
      }
      var theStmnt = stmntList[getNum(line, numStmnt)];
      var p = makeGGPane(paneKind, theStmnt);
      nextLine();
      var variantList = getNumList(theStmnt.length - 1);
      var varPane = p.firstChild.nextSibling;
      while (varPane != null) {
        var nextPane = varPane.nextSibling;
        if (!variantList.includes(getData(varPane).variant)) {
          p.removeChild(varPane);
        }
        varPane = nextPane;
      }
      return p;
    }

    function getSteps(stepsPane) {
      var kind, defined, used, inferred, subproofs, infHTML, inf, infData, premises;
      var casePrefix, lemmaDepth, introHTML, dotsHTML, subpf, infPane, subpfSteps;
      var gap, detailsPane, goalPane;
      nextLine();
      do {
        kind = getNum(line, noGoalGap);
        nextLine();
        defined = getNumList(maxVar);
        nextLine();
        if (kind == inference) {
          used = getStmntList();
          nextLine();
          inferred = getStmntList();
          nextLine();
          subproofs = getNum(line, subproofsLast);
          nextLine();
          infHTML = line;
          inf = makeInference(defined, used, inferred, infHTML);
          nextLine();
          if (subproofs != noSubproofs) {
            infData = getData(inf);
            infData.subproofs = subproofs;
            infPane = inf.firstChild;
            do {
              defined = getNumList(maxVar);
              nextLine();
              premises = getStmntList();
              nextLine();
              casePrefix = line;
              nextLine();
              lemmaDepth = getNum(line, Number.MAX_SAFE_INTEGER);
              nextLine();
              introHTML = line;
              nextLine();
              dotsHTML = line;
              subpf = makeSubproofStruct(defined, premises, casePrefix, lemmaDepth, introHTML, dotsHTML);
              subpfSteps = subpf.lastChild;
              nextLine();
              if (getNum(line, 1) == 1) {
                subpf.firstChild.classList.add("complete");
              }
              nextLine();
              if (getNum(line, 1) == 1) {
                subpfSteps.classList.add("hide");
                subpfSteps.previousSibling.classList.remove("hide");
              }
              getSteps(subpfSteps);
              if (subproofs == subproofsFirst) {
                inf.insertBefore(subpf, infPane);
              } else {
                inf.appendChild(subpf);
              }
              nextLine();
            } while (line != "</inf>");
          } else {
            if (line != "</inf>") {
              throw "Illegal inference.";
            }
          }
          stepsPane.appendChild(inf);
        } else { // Gap
          introHTML = line;
          gap = makeGapStruct(kind, defined, introHTML);
          detailsPane = gap.firstChild.lastChild;
          nextLine();
          if (getNum(line, 1) == 1) {
            detailsPane.classList.add("hide");
          }
          if (kind == goalGap) {
            nextLine();
            goalPane = getGGPane(goal);
          } else if (kind == defineGoalGap) {
            nextLine();
            goalPane = makeDefineGoalPane(getNum(line, maxVar));
          }
          nextLine();
          while (line != "</gap>") {
            detailsPane.appendChild(getGGPane(given));
            nextLine();
          }
          if (kind != noGoalGap) {
            detailsPane.appendChild(makeHeading("Goal:"));
            detailsPane.appendChild(goalPane);
          }
          stepsPane.appendChild(gap);
        }
        nextLine();
      } while (line != "</proof>");
    }
  
    try {
      nextLine();
      while (line != "</stmntList>") {
        stmnt = [];
        do {
          var form = parse(textToElem(line, "span", false), bool, false);
          if (form == null) {
            throw "Illegal formula: " + line + ".";
          }
          stmnt.push({theForm: form, theText: form.toText()})
          nextLine();
        } while (line != "</stmnt>");
        stmntList.push(stmnt);
        nextLine();
      }
      numStmnt = stmntList.length;
      nextLine();
      theoremHTML = line;
      nextLine();
      var defined = getNumList(maxVar);
      nextLine();
      var premises = getStmntList();
      newProof = makeProof(defined, premises, "", 0);
      getSteps(newProof);
      if (result != "") {
        throw "Extra characters at end of file.";
      }
      okButton.disabled = false;
      okButton.focus();
    }
    catch(err) {
      showMessage("Error in file: " + err);
    }
  }

  function finishOpen() {
    hideDialog();
    installProof(theoremHTML, newProof);
  }

  var theDialog = makeDialog(20);
  theDialog.appendChild(makeTextPane("Choose a file to open.", 0, 0.66));
  fileInput = document.createElement("INPUT");
  fileInput.type = "file";
  fileInput.onchange = startRead;
  theDialog.appendChild(fileInput);
  var okCancelPanel = makeButtonPanel(["Open", "Cancel"]);
  okCancelPanel.style.marginTop = "1em";
  theDialog.appendChild(okCancelPanel);
  okButton = okCancelPanel.firstChild;
  var cancelButton = okButton.nextSibling;
  okButton.disabled = true; // Enable OK when read has been successful
  okButton.onclick = finishOpen;
  cancelButton.onclick = function() {hideDialog()};
  showDialog(theDialog, okButton, true);
}

// Functions for saving proofs in HTML and PNG formats

function doSaveHTML() {
  if (mainProof == null) {
    return;
  }
  var htmlContent = generateProofHTML();
  var blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
  downloadBlob(blob, "PDProof.html");
}

function doSavePNG() {
  if (mainProof == null) {
    return;
  }
  getProofCanvas(function(canvas) {
    if (canvas.toBlob) {
      canvas.toBlob(function(blob) {
        downloadBlob(blob, "PDProof.png");
      }, "image/png");
    } else {
      var dataUrl = canvas.toDataURL("image/png");
      downloadDataURL(dataUrl, "PDProof.png");
    }
  });
}

function downloadBlob(blob, filename) {
  var myURL = URL.createObjectURL(blob);
  var anchor = document.createElement("A");
  anchor.href = myURL;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(function() {
    URL.revokeObjectURL(myURL);
  }, 1000);
}

function downloadDataURL(dataUrl, filename) {
  var anchor = document.createElement("A");
  anchor.href = dataUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

function escapeHTML(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function getProofExportCSS() {
  return [
    ".formula { font-family: Verdana, sans-serif; }",
    "sup { vertical-align: baseline; position: relative; top: -0.4em; }",
    "sub { vertical-align: baseline; position: relative; top: 0.4em; }",
    ".frame { position: relative; border: 1px solid gray; margin-left: 1em; margin-bottom: -1px; margin-right: -1px; }",
    ".pad-top { padding-top: 1px; }",
    ".pad-left { padding-left: 0.25em; }",
    ".intro { text-indent: 1.5em; padding-left: 0.25em; min-height: 1.5em; }",
    ".show-hide { font-size: 1em; width: 1.5em; height: 1.5em; position: absolute; top: 0px; left: 0px; margin-left: -1px; margin-top: -1px; border: 1px solid gray; background-color: rgb(220, 220, 220); cursor: pointer; box-sizing: border-box; text-align: center; padding: 0; line-height: 1.5em; }",
    ".complete { background-color: white; }",
    ".pink { background-color: lavenderblush; background-color: rgba(256, 200, 200, 0.2); }",
    ".hide { display: none !important; }"
  ].join("\n");
}

function generateProofHTML() {
  var thm = document.getElementById("theorem");
  if (!thm || !mainProof) return "";

  var selectedElems = Array.from(document.querySelectorAll(".selected"));
  selectedElems.forEach(function(el) { el.classList.remove("selected"); });

  var cloneThm = thm.cloneNode(true);
  var clonePf = mainProof.cloneNode(true);

  selectedElems.forEach(function(el) { el.classList.add("selected"); });

  var title = "Proof";
  var thmText = cloneThm.textContent.trim().split("\n")[0];
  if (thmText.length > 60) {
    thmText = thmText.substring(0, 57) + "...";
  }
  if (thmText) {
    title = thmText;
  }

  var currentLineHeight = (typeof lineHeight !== "undefined") ? lineHeight : 1.35;
  var currentFontSize = document.documentElement.style.fontSize || "16px";

  var html = '<!DOCTYPE html>\n<html lang="en">\n<head>\n' +
    '<meta charset="utf-8">\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    '<title>' + escapeHTML(title) + '</title>\n' +
    '<style>\n' +
    'body {\n' +
    '  font-family: serif;\n' +
    '  font-size: ' + currentFontSize + ';\n' +
    '  line-height: ' + currentLineHeight + 'em;\n' +

    '  margin: 8px;\n' +
    '  color: #000000;\n' +
    '  background-color: #ffffff;\n' +
    '}\n' +
    getProofExportCSS() + '\n' +
    '@media print {\n' +
    '  body {\n' +
    '    padding: 0;\n' +
    '    max-width: 100%;\n' +
    '  }\n' +
    '  .show-hide {\n' +
    '    print-color-adjust: exact;\n' +
    '    -webkit-print-color-adjust: exact;\n' +
    '  }\n' +
    '}\n' +
    '</style>\n' +
    '<script>\n' +
    'function toggleSubproof(btn) {\n' +
    '  var frame = btn.closest(".frame");\n' +
    '  if (!frame) return;\n' +
    '  var dotsPane = frame.querySelector(".pad-left");\n' +
    '  var stepsPane = frame.lastElementChild;\n' +
    '  if (stepsPane && stepsPane.classList.contains("hide")) {\n' +
    '    stepsPane.classList.remove("hide");\n' +
    '    if (dotsPane) dotsPane.classList.add("hide");\n' +
    '  } else if (stepsPane) {\n' +
    '    stepsPane.classList.add("hide");\n' +
    '    if (dotsPane) dotsPane.classList.remove("hide");\n' +
    '  }\n' +
    '}\n' +
    'window.addEventListener("DOMContentLoaded", function() {\n' +
    '  var btns = document.querySelectorAll("button.show-hide");\n' +
    '  btns.forEach(function(btn) {\n' +
    '    btn.onclick = function() { toggleSubproof(this); };\n' +
    '  });\n' +
    '});\n' +
    '</script>\n' +
    '</head>\n<body>\n' +
    '<div id="theorem">' + cloneThm.innerHTML + '</div>\n' +
    clonePf.outerHTML + '\n' +
    '</body>\n</html>';

  return html;
}

function getProofCanvas(onSuccess) {
  if (mainProof == null) return;

  var selectedElems = Array.from(document.querySelectorAll(".selected"));
  selectedElems.forEach(function(el) { el.classList.remove("selected"); });

  function restoreSelection() {
    selectedElems.forEach(function(el) { el.classList.add("selected"); });
  }

  function fallbackDirect() {
    try {
      var canvas = renderProofDirectToCanvas();
      restoreSelection();
      if (canvas) {
        onSuccess(canvas);
      }
    } catch (err) {
      restoreSelection();
      showMessage("Error exporting proof: " + err);
    }
  }

  try {
    renderForeignObject(function(canvas) {
      restoreSelection();
      onSuccess(canvas);
    }, fallbackDirect);
  } catch (e) {
    fallbackDirect();
  }
}

function renderForeignObject(successCb, failCb) {
  var thm = document.getElementById("theorem");
  if (!thm || !mainProof) {
    failCb();
    return;
  }
  var scrollX = window.pageXOffset || document.documentElement.scrollLeft || 0;
  var scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;

  var bounds = getProofBoundingBox(thm, mainProof, scrollX, scrollY);
  var padding = 8;
  var w = Math.ceil(bounds.width + (2 * padding));
  var h = Math.ceil(bounds.height + (2 * padding));

  var cloneThm = thm.cloneNode(true);
  var clonePf = mainProof.cloneNode(true);
  var wrapper = document.createElement("div");
  wrapper.style.backgroundColor = "white";
  wrapper.style.padding = padding + "px";
  wrapper.style.boxSizing = "border-box";
  wrapper.style.width = w + "px";
  wrapper.style.minHeight = h + "px";
  wrapper.style.fontFamily = "serif";
  wrapper.style.fontSize = document.documentElement.style.fontSize || "16px";
  var currentLineHeight = (typeof lineHeight !== "undefined") ? lineHeight : 1.35;
  wrapper.style.lineHeight = currentLineHeight + "em";
  wrapper.appendChild(cloneThm);
  wrapper.appendChild(clonePf);

  var svgStr = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '">' +
    '<foreignObject width="100%" height="100%">' +
    '<div xmlns="http://www.w3.org/1999/xhtml">' +
    '<style>' + getProofExportCSS() + '</style>' +
    wrapper.outerHTML +
    '</div></foreignObject></svg>';

  var blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
  var url = URL.createObjectURL(blob);
  var img = new Image();
  img.onload = function() {
    URL.revokeObjectURL(url);
    var scale = 2;
    var canvas = document.createElement("canvas");
    canvas.width = w * scale;
    canvas.height = h * scale;
    var ctx = canvas.getContext("2d");
    ctx.scale(scale, scale);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0);

    // Test if canvas was tainted (Safari SecurityError)
    try {
      canvas.toDataURL("image/png");
      successCb(canvas);
    } catch (secErr) {
      failCb();
    }
  };
  img.onerror = function() {
    URL.revokeObjectURL(url);
    failCb();
  };
  img.src = url;
}

function getProofBoundingBox(thm, pf, scrollX, scrollY) {
  var rThm = thm.getBoundingClientRect();
  var rPf = pf.getBoundingClientRect();
  var minX = Math.min(rThm.left, rPf.left) + scrollX;
  var minY = rThm.top + scrollY;
  var maxX = Math.max(rThm.right, rPf.right) + scrollX;
  var maxY = Math.max(rThm.bottom, rPf.bottom) + scrollY;

  function updateBounds(el) {
    if (!el || el.nodeType !== 1) return;
    if (el.classList.contains("hide")) return;
    var style = window.getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden") return;
    var r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      if (r.left + scrollX < minX) minX = r.left + scrollX;
      if (r.right + scrollX > maxX) maxX = r.right + scrollX;
      if (r.bottom + scrollY > maxY) maxY = r.bottom + scrollY;
    }
    var c = el.children;
    for (var i = 0; i < c.length; i++) {
      updateBounds(c[i]);
    }
  }

  updateBounds(thm);
  updateBounds(pf);

  return {
    minX: minX,
    minY: minY,
    maxX: maxX,
    maxY: maxY,
    width: maxX - minX,
    height: maxY - minY
  };
}

function getCanvasFont(style) {
  var fontStyle = style.fontStyle || "normal";
  var fontWeight = style.fontWeight || "normal";
  var fontSize = style.fontSize || "16px";
  var fontFamily = style.fontFamily || "serif";
  return fontStyle + " " + fontWeight + " " + fontSize + " " + fontFamily;
}

function renderProofDirectToCanvas() {
  var thm = document.getElementById("theorem");
  if (!thm || !mainProof) return null;

  var scrollX = window.pageXOffset || document.documentElement.scrollLeft || 0;
  var scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;

  var bounds = getProofBoundingBox(thm, mainProof, scrollX, scrollY);
  var padding = 8;
  var width = Math.ceil(bounds.width + (2 * padding));
  var height = Math.ceil(bounds.height + (2 * padding));
  var originX = bounds.minX - padding;
  var originY = bounds.minY - padding;

  var scale = 2; // 2x Retina resolution
  var canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  var ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  function walkElement(el) {
    if (!el || el.nodeType !== 1) return;
    if (el.classList.contains("hide")) return;
    var style = window.getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden") return;

    var r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      var x = r.left + scrollX - originX;
      var y = r.top + scrollY - originY;
      var w = r.width;
      var h = r.height;

      // Draw background if not transparent
      var bg = style.backgroundColor;
      if (bg && bg !== "transparent" && bg !== "rgba(0, 0, 0, 0)" && !el.classList.contains("selected")) {
        ctx.fillStyle = bg;
        ctx.fillRect(x, y, w, h);
      }

      // Draw borders
      var bTop = parseFloat(style.borderTopWidth) || 0;
      var bRight = parseFloat(style.borderRightWidth) || 0;
      var bBottom = parseFloat(style.borderBottomWidth) || 0;
      var bLeft = parseFloat(style.borderLeftWidth) || 0;

      if (bTop > 0 || bRight > 0 || bBottom > 0 || bLeft > 0) {
        ctx.strokeStyle = style.borderTopColor || style.borderLeftColor || "gray";
        ctx.lineWidth = Math.max(bTop, bLeft, 1);
        if (bTop > 0 && bRight > 0 && bBottom > 0 && bLeft > 0) {
          ctx.strokeRect(x, y, w, h);
        } else {
          if (bLeft > 0) {
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + h); ctx.stroke();
          }
          if (bTop > 0) {
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
          }
          if (bRight > 0) {
            ctx.beginPath(); ctx.moveTo(x + w, y); ctx.lineTo(x + w, y + h); ctx.stroke();
          }
          if (bBottom > 0) {
            ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x + w, y + h); ctx.stroke();
          }
        }
      }

      // If it's a BUTTON
      if (el.tagName === "BUTTON") {
        var btnText = el.textContent.trim();
        if (btnText) {
          ctx.font = getCanvasFont(style);
          ctx.fillStyle = style.color || "#000000";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(btnText, x + (w / 2), y + (h / 2));
        }
        return;
      }
    }

    var child = el.firstChild;
    while (child) {
      if (child.nodeType === 1) {
        walkElement(child);
      } else if (child.nodeType === 3) {
        drawTextNode(child);
      }
      child = child.nextSibling;
    }
  }

  function drawTextNode(node) {
    var str = node.nodeValue;
    if (!str || !str.trim()) return;
    var parent = node.parentElement;
    if (!parent) return;
    var style = window.getComputedStyle(parent);
    if (style.display === "none" || style.visibility === "hidden") return;

    ctx.font = getCanvasFont(style);
    ctx.fillStyle = style.color || "#000000";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";

    var range = document.createRange();
    range.selectNodeContents(node);
    var rects = range.getClientRects();
    if (rects.length === 0) return;

    if (rects.length === 1) {
      var r = rects[0];
      var x = r.left + scrollX - originX;
      var y = r.top + scrollY - originY + (r.height / 2);
      ctx.fillText(str, x, y);
    } else {
      var len = str.length;
      var lineStart = 0;
      range.setStart(node, 0);
      range.setEnd(node, 1);
      var prevRect = range.getBoundingClientRect();

      for (var i = 1; i < len; i++) {
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        var curRect = range.getBoundingClientRect();
        if (Math.abs(curRect.top - prevRect.top) > 4) {
          range.setStart(node, lineStart);
          range.setEnd(node, i);
          var lineRect = range.getBoundingClientRect();
          var lx = lineRect.left + scrollX - originX;
          var ly = lineRect.top + scrollY - originY + (lineRect.height / 2);
          ctx.fillText(str.substring(lineStart, i), lx, ly);
          lineStart = i;
        }
        prevRect = curRect;
      }
      if (lineStart < len) {
        range.setStart(node, lineStart);
        range.setEnd(node, len);
        var lineRect = range.getBoundingClientRect();
        var lx = lineRect.left + scrollX - originX;
        var ly = lineRect.top + scrollY - originY + (lineRect.height / 2);
        ctx.fillText(str.substring(lineStart, len), lx, ly);
      }
    }
  }

  walkElement(thm);
  walkElement(mainProof);

  return canvas;
}
