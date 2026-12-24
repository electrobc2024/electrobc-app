// Stickers de tablero de Electro BC (60x40 mm). Archivo generado por plantilla_app.py: el diseño sale de gen.py.
// QR: "QR Code Generator for JavaScript", Copyright (c) 2009 Kazuhiko Arase, licencia MIT.
(function(){

var qrcode = function() {

  /**
   * qrcode
   * @param typeNumber 1 to 40
   * @param errorCorrectionLevel 'L','M','Q','H'
   */
  var qrcode = function(typeNumber, errorCorrectionLevel) {

    var PAD0 = 0xEC;
    var PAD1 = 0x11;

    var _typeNumber = typeNumber;
    var _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
    var _modules = null;
    var _moduleCount = 0;
    var _dataCache = null;
    var _dataList = [];

    var _this = {};

    var makeImpl = function(test, maskPattern) {

      _moduleCount = _typeNumber * 4 + 17;
      _modules = function(moduleCount) {
        var modules = new Array(moduleCount);
        for (var row = 0; row < moduleCount; row += 1) {
          modules[row] = new Array(moduleCount);
          for (var col = 0; col < moduleCount; col += 1) {
            modules[row][col] = null;
          }
        }
        return modules;
      }(_moduleCount);

      setupPositionProbePattern(0, 0);
      setupPositionProbePattern(_moduleCount - 7, 0);
      setupPositionProbePattern(0, _moduleCount - 7);
      setupPositionAdjustPattern();
      setupTimingPattern();
      setupTypeInfo(test, maskPattern);

      if (_typeNumber >= 7) {
        setupTypeNumber(test);
      }

      if (_dataCache == null) {
        _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
      }

      mapData(_dataCache, maskPattern);
    };

    var setupPositionProbePattern = function(row, col) {

      for (var r = -1; r <= 7; r += 1) {

        if (row + r <= -1 || _moduleCount <= row + r) continue;

        for (var c = -1; c <= 7; c += 1) {

          if (col + c <= -1 || _moduleCount <= col + c) continue;

          if ( (0 <= r && r <= 6 && (c == 0 || c == 6) )
              || (0 <= c && c <= 6 && (r == 0 || r == 6) )
              || (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
            _modules[row + r][col + c] = true;
          } else {
            _modules[row + r][col + c] = false;
          }
        }
      }
    };

    var getBestMaskPattern = function() {

      var minLostPoint = 0;
      var pattern = 0;

      for (var i = 0; i < 8; i += 1) {

        makeImpl(true, i);

        var lostPoint = QRUtil.getLostPoint(_this);

        if (i == 0 || minLostPoint > lostPoint) {
          minLostPoint = lostPoint;
          pattern = i;
        }
      }

      return pattern;
    };

    var setupTimingPattern = function() {

      for (var r = 8; r < _moduleCount - 8; r += 1) {
        if (_modules[r][6] != null) {
          continue;
        }
        _modules[r][6] = (r % 2 == 0);
      }

      for (var c = 8; c < _moduleCount - 8; c += 1) {
        if (_modules[6][c] != null) {
          continue;
        }
        _modules[6][c] = (c % 2 == 0);
      }
    };

    var setupPositionAdjustPattern = function() {

      var pos = QRUtil.getPatternPosition(_typeNumber);

      for (var i = 0; i < pos.length; i += 1) {

        for (var j = 0; j < pos.length; j += 1) {

          var row = pos[i];
          var col = pos[j];

          if (_modules[row][col] != null) {
            continue;
          }

          for (var r = -2; r <= 2; r += 1) {

            for (var c = -2; c <= 2; c += 1) {

              if (r == -2 || r == 2 || c == -2 || c == 2
                  || (r == 0 && c == 0) ) {
                _modules[row + r][col + c] = true;
              } else {
                _modules[row + r][col + c] = false;
              }
            }
          }
        }
      }
    };

    var setupTypeNumber = function(test) {

      var bits = QRUtil.getBCHTypeNumber(_typeNumber);

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
      }

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
      }
    };

    var setupTypeInfo = function(test, maskPattern) {

      var data = (_errorCorrectionLevel << 3) | maskPattern;
      var bits = QRUtil.getBCHTypeInfo(data);
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 6) {
          _modules[i][8] = mod;
        } else if (i < 8) {
          _modules[i + 1][8] = mod;
        } else {
          _modules[_moduleCount - 15 + i][8] = mod;
        }
      }
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 8) {
          _modules[8][_moduleCount - i - 1] = mod;
        } else if (i < 9) {
          _modules[8][15 - i - 1 + 1] = mod;
        } else {
          _modules[8][15 - i - 1] = mod;
        }
      }
      _modules[_moduleCount - 8][8] = (!test);
    };

    var mapData = function(data, maskPattern) {

      var inc = -1;
      var row = _moduleCount - 1;
      var bitIndex = 7;
      var byteIndex = 0;
      var maskFunc = QRUtil.getMaskFunction(maskPattern);

      for (var col = _moduleCount - 1; col > 0; col -= 2) {

        if (col == 6) col -= 1;

        while (true) {

          for (var c = 0; c < 2; c += 1) {

            if (_modules[row][col - c] == null) {

              var dark = false;

              if (byteIndex < data.length) {
                dark = ( ( (data[byteIndex] >>> bitIndex) & 1) == 1);
              }

              var mask = maskFunc(row, col - c);

              if (mask) {
                dark = !dark;
              }

              _modules[row][col - c] = dark;
              bitIndex -= 1;

              if (bitIndex == -1) {
                byteIndex += 1;
                bitIndex = 7;
              }
            }
          }

          row += inc;

          if (row < 0 || _moduleCount <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }
    };

    var createBytes = function(buffer, rsBlocks) {

      var offset = 0;

      var maxDcCount = 0;
      var maxEcCount = 0;

      var dcdata = new Array(rsBlocks.length);
      var ecdata = new Array(rsBlocks.length);

      for (var r = 0; r < rsBlocks.length; r += 1) {

        var dcCount = rsBlocks[r].dataCount;
        var ecCount = rsBlocks[r].totalCount - dcCount;

        maxDcCount = Math.max(maxDcCount, dcCount);
        maxEcCount = Math.max(maxEcCount, ecCount);

        dcdata[r] = new Array(dcCount);

        for (var i = 0; i < dcdata[r].length; i += 1) {
          dcdata[r][i] = 0xff & buffer.getBuffer()[i + offset];
        }
        offset += dcCount;

        var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
        var rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);

        var modPoly = rawPoly.mod(rsPoly);
        ecdata[r] = new Array(rsPoly.getLength() - 1);
        for (var i = 0; i < ecdata[r].length; i += 1) {
          var modIndex = i + modPoly.getLength() - ecdata[r].length;
          ecdata[r][i] = (modIndex >= 0)? modPoly.getAt(modIndex) : 0;
        }
      }

      var totalCodeCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalCodeCount += rsBlocks[i].totalCount;
      }

      var data = new Array(totalCodeCount);
      var index = 0;

      for (var i = 0; i < maxDcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < dcdata[r].length) {
            data[index] = dcdata[r][i];
            index += 1;
          }
        }
      }

      for (var i = 0; i < maxEcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < ecdata[r].length) {
            data[index] = ecdata[r][i];
            index += 1;
          }
        }
      }

      return data;
    };

    var createData = function(typeNumber, errorCorrectionLevel, dataList) {

      var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectionLevel);

      var buffer = qrBitBuffer();

      for (var i = 0; i < dataList.length; i += 1) {
        var data = dataList[i];
        buffer.put(data.getMode(), 4);
        buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
        data.write(buffer);
      }
      var totalDataCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalDataCount += rsBlocks[i].dataCount;
      }

      if (buffer.getLengthInBits() > totalDataCount * 8) {
        throw 'code length overflow. ('
          + buffer.getLengthInBits()
          + '>'
          + totalDataCount * 8
          + ')';
      }
      if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
        buffer.put(0, 4);
      }
      while (buffer.getLengthInBits() % 8 != 0) {
        buffer.putBit(false);
      }
      while (true) {

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD0, 8);

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD1, 8);
      }

      return createBytes(buffer, rsBlocks);
    };

    _this.addData = function(data, mode) {

      mode = mode || 'Byte';

      var newData = null;

      switch(mode) {
      case 'Numeric' :
        newData = qrNumber(data);
        break;
      case 'Alphanumeric' :
        newData = qrAlphaNum(data);
        break;
      case 'Byte' :
        newData = qr8BitByte(data);
        break;
      case 'Kanji' :
        newData = qrKanji(data);
        break;
      default :
        throw 'mode:' + mode;
      }

      _dataList.push(newData);
      _dataCache = null;
    };

    _this.isDark = function(row, col) {
      if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
        throw row + ',' + col;
      }
      return _modules[row][col];
    };

    _this.getModuleCount = function() {
      return _moduleCount;
    };

    _this.make = function() {
      if (_typeNumber < 1) {
        var typeNumber = 1;

        for (; typeNumber < 40; typeNumber++) {
          var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, _errorCorrectionLevel);
          var buffer = qrBitBuffer();

          for (var i = 0; i < _dataList.length; i++) {
            var data = _dataList[i];
            buffer.put(data.getMode(), 4);
            buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
            data.write(buffer);
          }

          var totalDataCount = 0;
          for (var i = 0; i < rsBlocks.length; i++) {
            totalDataCount += rsBlocks[i].dataCount;
          }

          if (buffer.getLengthInBits() <= totalDataCount * 8) {
            break;
          }
        }

        _typeNumber = typeNumber;
      }

      makeImpl(false, getBestMaskPattern() );
    };

    _this.createTableTag = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var qrHtml = '';

      qrHtml += '<table style="';
      qrHtml += ' border-width: 0px; border-style: none;';
      qrHtml += ' border-collapse: collapse;';
      qrHtml += ' padding: 0px; margin: ' + margin + 'px;';
      qrHtml += '">';
      qrHtml += '<tbody>';

      for (var r = 0; r < _this.getModuleCount(); r += 1) {

        qrHtml += '<tr>';

        for (var c = 0; c < _this.getModuleCount(); c += 1) {
          qrHtml += '<td style="';
          qrHtml += ' border-width: 0px; border-style: none;';
          qrHtml += ' border-collapse: collapse;';
          qrHtml += ' padding: 0px; margin: 0px;';
          qrHtml += ' width: ' + cellSize + 'px;';
          qrHtml += ' height: ' + cellSize + 'px;';
          qrHtml += ' background-color: ';
          qrHtml += _this.isDark(r, c)? '#000000' : '#ffffff';
          qrHtml += ';';
          qrHtml += '"/>';
        }

        qrHtml += '</tr>';
      }

      qrHtml += '</tbody>';
      qrHtml += '</table>';

      return qrHtml;
    };

    _this.createSvgTag = function(cellSize, margin, alt, title) {

      var opts = {};
      if (typeof arguments[0] == 'object') {
        opts = arguments[0];
        cellSize = opts.cellSize;
        margin = opts.margin;
        alt = opts.alt;
        title = opts.title;
      }

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;
      alt = (typeof alt === 'string') ? {text: alt} : alt || {};
      alt.text = alt.text || null;
      alt.id = (alt.text) ? alt.id || 'qrcode-description' : null;
      title = (typeof title === 'string') ? {text: title} : title || {};
      title.text = title.text || null;
      title.id = (title.text) ? title.id || 'qrcode-title' : null;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var c, mc, r, mr, qrSvg='', rect;

      rect = 'l' + cellSize + ',0 0,' + cellSize +
        ' -' + cellSize + ',0 0,-' + cellSize + 'z ';

      qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
      qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : '';
      qrSvg += ' viewBox="0 0 ' + size + ' ' + size + '" ';
      qrSvg += ' preserveAspectRatio="xMinYMin meet"';
      qrSvg += (title.text || alt.text) ? ' role="img" aria-labelledby="' +
          escapeXml([title.id, alt.id].join(' ').trim() ) + '"' : '';
      qrSvg += '>';
      qrSvg += (title.text) ? '<title id="' + escapeXml(title.id) + '">' +
          escapeXml(title.text) + '</title>' : '';
      qrSvg += (alt.text) ? '<description id="' + escapeXml(alt.id) + '">' +
          escapeXml(alt.text) + '</description>' : '';
      qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
      qrSvg += '<path d="';

      for (r = 0; r < _this.getModuleCount(); r += 1) {
        mr = r * cellSize + margin;
        for (c = 0; c < _this.getModuleCount(); c += 1) {
          if (_this.isDark(r, c) ) {
            mc = c*cellSize+margin;
            qrSvg += 'M' + mc + ',' + mr + rect;
          }
        }
      }

      qrSvg += '" stroke="transparent" fill="black"/>';
      qrSvg += '</svg>';

      return qrSvg;
    };

    _this.createDataURL = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      return createDataURL(size, size, function(x, y) {
        if (min <= x && x < max && min <= y && y < max) {
          var c = Math.floor( (x - min) / cellSize);
          var r = Math.floor( (y - min) / cellSize);
          return _this.isDark(r, c)? 0 : 1;
        } else {
          return 1;
        }
      } );
    };

    _this.createImgTag = function(cellSize, margin, alt) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;

      var img = '';
      img += '<img';
      img += '\u0020src="';
      img += _this.createDataURL(cellSize, margin);
      img += '"';
      img += '\u0020width="';
      img += size;
      img += '"';
      img += '\u0020height="';
      img += size;
      img += '"';
      if (alt) {
        img += '\u0020alt="';
        img += escapeXml(alt);
        img += '"';
      }
      img += '/>';

      return img;
    };

    var escapeXml = function(s) {
      var escaped = '';
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charAt(i);
        switch(c) {
        case '<': escaped += '&lt;'; break;
        case '>': escaped += '&gt;'; break;
        case '&': escaped += '&amp;'; break;
        case '"': escaped += '&quot;'; break;
        default : escaped += c; break;
        }
      }
      return escaped;
    };

    var _createHalfASCII = function(margin) {
      var cellSize = 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r1, r2, p;

      var blocks = {
        '██': '█',
        '█ ': '▀',
        ' █': '▄',
        '  ': ' '
      };

      var blocksLastLineNoMargin = {
        '██': '▀',
        '█ ': '▀',
        ' █': ' ',
        '  ': ' '
      };

      var ascii = '';
      for (y = 0; y < size; y += 2) {
        r1 = Math.floor((y - min) / cellSize);
        r2 = Math.floor((y + 1 - min) / cellSize);
        for (x = 0; x < size; x += 1) {
          p = '█';

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
            p = ' ';
          }

          if (min <= x && x < max && min <= y+1 && y+1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
            p += ' ';
          }
          else {
            p += '█';
          }
          ascii += (margin < 1 && y+1 >= max) ? blocksLastLineNoMargin[p] : blocks[p];
        }

        ascii += '\n';
      }

      if (size % 2 && margin > 0) {
        return ascii.substring(0, ascii.length - size - 1) + Array(size+1).join('▀');
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.createASCII = function(cellSize, margin) {
      cellSize = cellSize || 1;

      if (cellSize < 2) {
        return _createHalfASCII(margin);
      }

      cellSize -= 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r, p;

      var white = Array(cellSize+1).join('██');
      var black = Array(cellSize+1).join('  ');

      var ascii = '';
      var line = '';
      for (y = 0; y < size; y += 1) {
        r = Math.floor( (y - min) / cellSize);
        line = '';
        for (x = 0; x < size; x += 1) {
          p = 1;

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
            p = 0;
          }
          line += p ? white : black;
        }

        for (r = 0; r < cellSize; r += 1) {
          ascii += line + '\n';
        }
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.renderTo2dContext = function(context, cellSize) {
      cellSize = cellSize || 2;
      var length = _this.getModuleCount();
      for (var row = 0; row < length; row++) {
        for (var col = 0; col < length; col++) {
          context.fillStyle = _this.isDark(row, col) ? 'black' : 'white';
          context.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
        }
      }
    }

    return _this;
  };

  qrcode.stringToBytesFuncs = {
    'default' : function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        bytes.push(c & 0xff);
      }
      return bytes;
    }
  };

  qrcode.stringToBytes = qrcode.stringToBytesFuncs['default'];

  /**
   * @param unicodeData base64 string of byte array.
   * [16bit Unicode],[16bit Bytes], ...
   * @param numChars
   */
  qrcode.createStringToBytes = function(unicodeData, numChars) {

    var unicodeMap = function() {

      var bin = base64DecodeInputStream(unicodeData);
      var read = function() {
        var b = bin.read();
        if (b == -1) throw 'eof';
        return b;
      };

      var count = 0;
      var unicodeMap = {};
      while (true) {
        var b0 = bin.read();
        if (b0 == -1) break;
        var b1 = read();
        var b2 = read();
        var b3 = read();
        var k = String.fromCharCode( (b0 << 8) | b1);
        var v = (b2 << 8) | b3;
        unicodeMap[k] = v;
        count += 1;
      }
      if (count != numChars) {
        throw count + ' != ' + numChars;
      }

      return unicodeMap;
    }();

    var unknownChar = '?'.charCodeAt(0);

    return function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        if (c < 128) {
          bytes.push(c);
        } else {
          var b = unicodeMap[s.charAt(i)];
          if (typeof b == 'number') {
            if ( (b & 0xff) == b) {
              bytes.push(b);
            } else {
              bytes.push(b >>> 8);
              bytes.push(b & 0xff);
            }
          } else {
            bytes.push(unknownChar);
          }
        }
      }
      return bytes;
    };
  };

  var QRMode = {
    MODE_NUMBER :    1 << 0,
    MODE_ALPHA_NUM : 1 << 1,
    MODE_8BIT_BYTE : 1 << 2,
    MODE_KANJI :     1 << 3
  };

  var QRErrorCorrectionLevel = {
    L : 1,
    M : 0,
    Q : 3,
    H : 2
  };

  var QRMaskPattern = {
    PATTERN000 : 0,
    PATTERN001 : 1,
    PATTERN010 : 2,
    PATTERN011 : 3,
    PATTERN100 : 4,
    PATTERN101 : 5,
    PATTERN110 : 6,
    PATTERN111 : 7
  };

  var QRUtil = function() {

    var PATTERN_POSITION_TABLE = [
      [],
      [6, 18],
      [6, 22],
      [6, 26],
      [6, 30],
      [6, 34],
      [6, 22, 38],
      [6, 24, 42],
      [6, 26, 46],
      [6, 28, 50],
      [6, 30, 54],
      [6, 32, 58],
      [6, 34, 62],
      [6, 26, 46, 66],
      [6, 26, 48, 70],
      [6, 26, 50, 74],
      [6, 30, 54, 78],
      [6, 30, 56, 82],
      [6, 30, 58, 86],
      [6, 34, 62, 90],
      [6, 28, 50, 72, 94],
      [6, 26, 50, 74, 98],
      [6, 30, 54, 78, 102],
      [6, 28, 54, 80, 106],
      [6, 32, 58, 84, 110],
      [6, 30, 58, 86, 114],
      [6, 34, 62, 90, 118],
      [6, 26, 50, 74, 98, 122],
      [6, 30, 54, 78, 102, 126],
      [6, 26, 52, 78, 104, 130],
      [6, 30, 56, 82, 108, 134],
      [6, 34, 60, 86, 112, 138],
      [6, 30, 58, 86, 114, 142],
      [6, 34, 62, 90, 118, 146],
      [6, 30, 54, 78, 102, 126, 150],
      [6, 24, 50, 76, 102, 128, 154],
      [6, 28, 54, 80, 106, 132, 158],
      [6, 32, 58, 84, 110, 136, 162],
      [6, 26, 54, 82, 110, 138, 166],
      [6, 30, 58, 86, 114, 142, 170]
    ];
    var G15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0);
    var G18 = (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0);
    var G15_MASK = (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1);

    var _this = {};

    var getBCHDigit = function(data) {
      var digit = 0;
      while (data != 0) {
        digit += 1;
        data >>>= 1;
      }
      return digit;
    };

    _this.getBCHTypeInfo = function(data) {
      var d = data << 10;
      while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
        d ^= (G15 << (getBCHDigit(d) - getBCHDigit(G15) ) );
      }
      return ( (data << 10) | d) ^ G15_MASK;
    };

    _this.getBCHTypeNumber = function(data) {
      var d = data << 12;
      while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
        d ^= (G18 << (getBCHDigit(d) - getBCHDigit(G18) ) );
      }
      return (data << 12) | d;
    };

    _this.getPatternPosition = function(typeNumber) {
      return PATTERN_POSITION_TABLE[typeNumber - 1];
    };

    _this.getMaskFunction = function(maskPattern) {

      switch (maskPattern) {

      case QRMaskPattern.PATTERN000 :
        return function(i, j) { return (i + j) % 2 == 0; };
      case QRMaskPattern.PATTERN001 :
        return function(i, j) { return i % 2 == 0; };
      case QRMaskPattern.PATTERN010 :
        return function(i, j) { return j % 3 == 0; };
      case QRMaskPattern.PATTERN011 :
        return function(i, j) { return (i + j) % 3 == 0; };
      case QRMaskPattern.PATTERN100 :
        return function(i, j) { return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 == 0; };
      case QRMaskPattern.PATTERN101 :
        return function(i, j) { return (i * j) % 2 + (i * j) % 3 == 0; };
      case QRMaskPattern.PATTERN110 :
        return function(i, j) { return ( (i * j) % 2 + (i * j) % 3) % 2 == 0; };
      case QRMaskPattern.PATTERN111 :
        return function(i, j) { return ( (i * j) % 3 + (i + j) % 2) % 2 == 0; };

      default :
        throw 'bad maskPattern:' + maskPattern;
      }
    };

    _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
      var a = qrPolynomial([1], 0);
      for (var i = 0; i < errorCorrectLength; i += 1) {
        a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0) );
      }
      return a;
    };

    _this.getLengthInBits = function(mode, type) {

      if (1 <= type && type < 10) {

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 10;
        case QRMode.MODE_ALPHA_NUM : return 9;
        case QRMode.MODE_8BIT_BYTE : return 8;
        case QRMode.MODE_KANJI     : return 8;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 27) {

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 12;
        case QRMode.MODE_ALPHA_NUM : return 11;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 10;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 41) {

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 14;
        case QRMode.MODE_ALPHA_NUM : return 13;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 12;
        default :
          throw 'mode:' + mode;
        }

      } else {
        throw 'type:' + type;
      }
    };

    _this.getLostPoint = function(qrcode) {

      var moduleCount = qrcode.getModuleCount();

      var lostPoint = 0;

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount; col += 1) {

          var sameCount = 0;
          var dark = qrcode.isDark(row, col);

          for (var r = -1; r <= 1; r += 1) {

            if (row + r < 0 || moduleCount <= row + r) {
              continue;
            }

            for (var c = -1; c <= 1; c += 1) {

              if (col + c < 0 || moduleCount <= col + c) {
                continue;
              }

              if (r == 0 && c == 0) {
                continue;
              }

              if (dark == qrcode.isDark(row + r, col + c) ) {
                sameCount += 1;
              }
            }
          }

          if (sameCount > 5) {
            lostPoint += (3 + sameCount - 5);
          }
        }
      };

      for (var row = 0; row < moduleCount - 1; row += 1) {
        for (var col = 0; col < moduleCount - 1; col += 1) {
          var count = 0;
          if (qrcode.isDark(row, col) ) count += 1;
          if (qrcode.isDark(row + 1, col) ) count += 1;
          if (qrcode.isDark(row, col + 1) ) count += 1;
          if (qrcode.isDark(row + 1, col + 1) ) count += 1;
          if (count == 0 || count == 4) {
            lostPoint += 3;
          }
        }
      }

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount - 6; col += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row, col + 1)
              &&  qrcode.isDark(row, col + 2)
              &&  qrcode.isDark(row, col + 3)
              &&  qrcode.isDark(row, col + 4)
              && !qrcode.isDark(row, col + 5)
              &&  qrcode.isDark(row, col + 6) ) {
            lostPoint += 40;
          }
        }
      }

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount - 6; row += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row + 1, col)
              &&  qrcode.isDark(row + 2, col)
              &&  qrcode.isDark(row + 3, col)
              &&  qrcode.isDark(row + 4, col)
              && !qrcode.isDark(row + 5, col)
              &&  qrcode.isDark(row + 6, col) ) {
            lostPoint += 40;
          }
        }
      }

      var darkCount = 0;

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount; row += 1) {
          if (qrcode.isDark(row, col) ) {
            darkCount += 1;
          }
        }
      }

      var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
      lostPoint += ratio * 10;

      return lostPoint;
    };

    return _this;
  }();

  var QRMath = function() {

    var EXP_TABLE = new Array(256);
    var LOG_TABLE = new Array(256);
    for (var i = 0; i < 8; i += 1) {
      EXP_TABLE[i] = 1 << i;
    }
    for (var i = 8; i < 256; i += 1) {
      EXP_TABLE[i] = EXP_TABLE[i - 4]
        ^ EXP_TABLE[i - 5]
        ^ EXP_TABLE[i - 6]
        ^ EXP_TABLE[i - 8];
    }
    for (var i = 0; i < 255; i += 1) {
      LOG_TABLE[EXP_TABLE[i] ] = i;
    }

    var _this = {};

    _this.glog = function(n) {

      if (n < 1) {
        throw 'glog(' + n + ')';
      }

      return LOG_TABLE[n];
    };

    _this.gexp = function(n) {

      while (n < 0) {
        n += 255;
      }

      while (n >= 256) {
        n -= 255;
      }

      return EXP_TABLE[n];
    };

    return _this;
  }();

  function qrPolynomial(num, shift) {

    if (typeof num.length == 'undefined') {
      throw num.length + '/' + shift;
    }

    var _num = function() {
      var offset = 0;
      while (offset < num.length && num[offset] == 0) {
        offset += 1;
      }
      var _num = new Array(num.length - offset + shift);
      for (var i = 0; i < num.length - offset; i += 1) {
        _num[i] = num[i + offset];
      }
      return _num;
    }();

    var _this = {};

    _this.getAt = function(index) {
      return _num[index];
    };

    _this.getLength = function() {
      return _num.length;
    };

    _this.multiply = function(e) {

      var num = new Array(_this.getLength() + e.getLength() - 1);

      for (var i = 0; i < _this.getLength(); i += 1) {
        for (var j = 0; j < e.getLength(); j += 1) {
          num[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i) ) + QRMath.glog(e.getAt(j) ) );
        }
      }

      return qrPolynomial(num, 0);
    };

    _this.mod = function(e) {

      if (_this.getLength() - e.getLength() < 0) {
        return _this;
      }

      var ratio = QRMath.glog(_this.getAt(0) ) - QRMath.glog(e.getAt(0) );

      var num = new Array(_this.getLength() );
      for (var i = 0; i < _this.getLength(); i += 1) {
        num[i] = _this.getAt(i);
      }

      for (var i = 0; i < e.getLength(); i += 1) {
        num[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i) ) + ratio);
      }
      return qrPolynomial(num, 0).mod(e);
    };

    return _this;
  };

  var QRRSBlock = function() {

    var RS_BLOCK_TABLE = [
      [1, 26, 19],
      [1, 26, 16],
      [1, 26, 13],
      [1, 26, 9],
      [1, 44, 34],
      [1, 44, 28],
      [1, 44, 22],
      [1, 44, 16],
      [1, 70, 55],
      [1, 70, 44],
      [2, 35, 17],
      [2, 35, 13],
      [1, 100, 80],
      [2, 50, 32],
      [2, 50, 24],
      [4, 25, 9],
      [1, 134, 108],
      [2, 67, 43],
      [2, 33, 15, 2, 34, 16],
      [2, 33, 11, 2, 34, 12],
      [2, 86, 68],
      [4, 43, 27],
      [4, 43, 19],
      [4, 43, 15],
      [2, 98, 78],
      [4, 49, 31],
      [2, 32, 14, 4, 33, 15],
      [4, 39, 13, 1, 40, 14],
      [2, 121, 97],
      [2, 60, 38, 2, 61, 39],
      [4, 40, 18, 2, 41, 19],
      [4, 40, 14, 2, 41, 15],
      [2, 146, 116],
      [3, 58, 36, 2, 59, 37],
      [4, 36, 16, 4, 37, 17],
      [4, 36, 12, 4, 37, 13],
      [2, 86, 68, 2, 87, 69],
      [4, 69, 43, 1, 70, 44],
      [6, 43, 19, 2, 44, 20],
      [6, 43, 15, 2, 44, 16],
      [4, 101, 81],
      [1, 80, 50, 4, 81, 51],
      [4, 50, 22, 4, 51, 23],
      [3, 36, 12, 8, 37, 13],
      [2, 116, 92, 2, 117, 93],
      [6, 58, 36, 2, 59, 37],
      [4, 46, 20, 6, 47, 21],
      [7, 42, 14, 4, 43, 15],
      [4, 133, 107],
      [8, 59, 37, 1, 60, 38],
      [8, 44, 20, 4, 45, 21],
      [12, 33, 11, 4, 34, 12],
      [3, 145, 115, 1, 146, 116],
      [4, 64, 40, 5, 65, 41],
      [11, 36, 16, 5, 37, 17],
      [11, 36, 12, 5, 37, 13],
      [5, 109, 87, 1, 110, 88],
      [5, 65, 41, 5, 66, 42],
      [5, 54, 24, 7, 55, 25],
      [11, 36, 12, 7, 37, 13],
      [5, 122, 98, 1, 123, 99],
      [7, 73, 45, 3, 74, 46],
      [15, 43, 19, 2, 44, 20],
      [3, 45, 15, 13, 46, 16],
      [1, 135, 107, 5, 136, 108],
      [10, 74, 46, 1, 75, 47],
      [1, 50, 22, 15, 51, 23],
      [2, 42, 14, 17, 43, 15],
      [5, 150, 120, 1, 151, 121],
      [9, 69, 43, 4, 70, 44],
      [17, 50, 22, 1, 51, 23],
      [2, 42, 14, 19, 43, 15],
      [3, 141, 113, 4, 142, 114],
      [3, 70, 44, 11, 71, 45],
      [17, 47, 21, 4, 48, 22],
      [9, 39, 13, 16, 40, 14],
      [3, 135, 107, 5, 136, 108],
      [3, 67, 41, 13, 68, 42],
      [15, 54, 24, 5, 55, 25],
      [15, 43, 15, 10, 44, 16],
      [4, 144, 116, 4, 145, 117],
      [17, 68, 42],
      [17, 50, 22, 6, 51, 23],
      [19, 46, 16, 6, 47, 17],
      [2, 139, 111, 7, 140, 112],
      [17, 74, 46],
      [7, 54, 24, 16, 55, 25],
      [34, 37, 13],
      [4, 151, 121, 5, 152, 122],
      [4, 75, 47, 14, 76, 48],
      [11, 54, 24, 14, 55, 25],
      [16, 45, 15, 14, 46, 16],
      [6, 147, 117, 4, 148, 118],
      [6, 73, 45, 14, 74, 46],
      [11, 54, 24, 16, 55, 25],
      [30, 46, 16, 2, 47, 17],
      [8, 132, 106, 4, 133, 107],
      [8, 75, 47, 13, 76, 48],
      [7, 54, 24, 22, 55, 25],
      [22, 45, 15, 13, 46, 16],
      [10, 142, 114, 2, 143, 115],
      [19, 74, 46, 4, 75, 47],
      [28, 50, 22, 6, 51, 23],
      [33, 46, 16, 4, 47, 17],
      [8, 152, 122, 4, 153, 123],
      [22, 73, 45, 3, 74, 46],
      [8, 53, 23, 26, 54, 24],
      [12, 45, 15, 28, 46, 16],
      [3, 147, 117, 10, 148, 118],
      [3, 73, 45, 23, 74, 46],
      [4, 54, 24, 31, 55, 25],
      [11, 45, 15, 31, 46, 16],
      [7, 146, 116, 7, 147, 117],
      [21, 73, 45, 7, 74, 46],
      [1, 53, 23, 37, 54, 24],
      [19, 45, 15, 26, 46, 16],
      [5, 145, 115, 10, 146, 116],
      [19, 75, 47, 10, 76, 48],
      [15, 54, 24, 25, 55, 25],
      [23, 45, 15, 25, 46, 16],
      [13, 145, 115, 3, 146, 116],
      [2, 74, 46, 29, 75, 47],
      [42, 54, 24, 1, 55, 25],
      [23, 45, 15, 28, 46, 16],
      [17, 145, 115],
      [10, 74, 46, 23, 75, 47],
      [10, 54, 24, 35, 55, 25],
      [19, 45, 15, 35, 46, 16],
      [17, 145, 115, 1, 146, 116],
      [14, 74, 46, 21, 75, 47],
      [29, 54, 24, 19, 55, 25],
      [11, 45, 15, 46, 46, 16],
      [13, 145, 115, 6, 146, 116],
      [14, 74, 46, 23, 75, 47],
      [44, 54, 24, 7, 55, 25],
      [59, 46, 16, 1, 47, 17],
      [12, 151, 121, 7, 152, 122],
      [12, 75, 47, 26, 76, 48],
      [39, 54, 24, 14, 55, 25],
      [22, 45, 15, 41, 46, 16],
      [6, 151, 121, 14, 152, 122],
      [6, 75, 47, 34, 76, 48],
      [46, 54, 24, 10, 55, 25],
      [2, 45, 15, 64, 46, 16],
      [17, 152, 122, 4, 153, 123],
      [29, 74, 46, 14, 75, 47],
      [49, 54, 24, 10, 55, 25],
      [24, 45, 15, 46, 46, 16],
      [4, 152, 122, 18, 153, 123],
      [13, 74, 46, 32, 75, 47],
      [48, 54, 24, 14, 55, 25],
      [42, 45, 15, 32, 46, 16],
      [20, 147, 117, 4, 148, 118],
      [40, 75, 47, 7, 76, 48],
      [43, 54, 24, 22, 55, 25],
      [10, 45, 15, 67, 46, 16],
      [19, 148, 118, 6, 149, 119],
      [18, 75, 47, 31, 76, 48],
      [34, 54, 24, 34, 55, 25],
      [20, 45, 15, 61, 46, 16]
    ];

    var qrRSBlock = function(totalCount, dataCount) {
      var _this = {};
      _this.totalCount = totalCount;
      _this.dataCount = dataCount;
      return _this;
    };

    var _this = {};

    var getRsBlockTable = function(typeNumber, errorCorrectionLevel) {

      switch(errorCorrectionLevel) {
      case QRErrorCorrectionLevel.L :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
      case QRErrorCorrectionLevel.M :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
      case QRErrorCorrectionLevel.Q :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
      case QRErrorCorrectionLevel.H :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
      default :
        return undefined;
      }
    };

    _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {

      var rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);

      if (typeof rsBlock == 'undefined') {
        throw 'bad rs block @ typeNumber:' + typeNumber +
            '/errorCorrectionLevel:' + errorCorrectionLevel;
      }

      var length = rsBlock.length / 3;

      var list = [];

      for (var i = 0; i < length; i += 1) {

        var count = rsBlock[i * 3 + 0];
        var totalCount = rsBlock[i * 3 + 1];
        var dataCount = rsBlock[i * 3 + 2];

        for (var j = 0; j < count; j += 1) {
          list.push(qrRSBlock(totalCount, dataCount) );
        }
      }

      return list;
    };

    return _this;
  }();

  var qrBitBuffer = function() {

    var _buffer = [];
    var _length = 0;

    var _this = {};

    _this.getBuffer = function() {
      return _buffer;
    };

    _this.getAt = function(index) {
      var bufIndex = Math.floor(index / 8);
      return ( (_buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
    };

    _this.put = function(num, length) {
      for (var i = 0; i < length; i += 1) {
        _this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
      }
    };

    _this.getLengthInBits = function() {
      return _length;
    };

    _this.putBit = function(bit) {

      var bufIndex = Math.floor(_length / 8);
      if (_buffer.length <= bufIndex) {
        _buffer.push(0);
      }

      if (bit) {
        _buffer[bufIndex] |= (0x80 >>> (_length % 8) );
      }

      _length += 1;
    };

    return _this;
  };

  var qrNumber = function(data) {

    var _mode = QRMode.MODE_NUMBER;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var data = _data;

      var i = 0;

      while (i + 2 < data.length) {
        buffer.put(strToNum(data.substring(i, i + 3) ), 10);
        i += 3;
      }

      if (i < data.length) {
        if (data.length - i == 1) {
          buffer.put(strToNum(data.substring(i, i + 1) ), 4);
        } else if (data.length - i == 2) {
          buffer.put(strToNum(data.substring(i, i + 2) ), 7);
        }
      }
    };

    var strToNum = function(s) {
      var num = 0;
      for (var i = 0; i < s.length; i += 1) {
        num = num * 10 + chatToNum(s.charAt(i) );
      }
      return num;
    };

    var chatToNum = function(c) {
      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      }
      throw 'illegal char :' + c;
    };

    return _this;
  };

  var qrAlphaNum = function(data) {

    var _mode = QRMode.MODE_ALPHA_NUM;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var s = _data;

      var i = 0;

      while (i + 1 < s.length) {
        buffer.put(
          getCode(s.charAt(i) ) * 45 +
          getCode(s.charAt(i + 1) ), 11);
        i += 2;
      }

      if (i < s.length) {
        buffer.put(getCode(s.charAt(i) ), 6);
      }
    };

    var getCode = function(c) {

      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      } else if ('A' <= c && c <= 'Z') {
        return c.charCodeAt(0) - 'A'.charCodeAt(0) + 10;
      } else {
        switch (c) {
        case ' ' : return 36;
        case '$' : return 37;
        case '%' : return 38;
        case '*' : return 39;
        case '+' : return 40;
        case '-' : return 41;
        case '.' : return 42;
        case '/' : return 43;
        case ':' : return 44;
        default :
          throw 'illegal char :' + c;
        }
      }
    };

    return _this;
  };

  var qr8BitByte = function(data) {

    var _mode = QRMode.MODE_8BIT_BYTE;
    var _data = data;
    var _bytes = qrcode.stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _bytes.length;
    };

    _this.write = function(buffer) {
      for (var i = 0; i < _bytes.length; i += 1) {
        buffer.put(_bytes[i], 8);
      }
    };

    return _this;
  };

  var qrKanji = function(data) {

    var _mode = QRMode.MODE_KANJI;
    var _data = data;

    var stringToBytes = qrcode.stringToBytesFuncs['SJIS'];
    if (!stringToBytes) {
      throw 'sjis not supported.';
    }
    !function(c, code) {
      var test = stringToBytes(c);
      if (test.length != 2 || ( (test[0] << 8) | test[1]) != code) {
        throw 'sjis not supported.';
      }
    }('\u53cb', 0x9746);

    var _bytes = stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return ~~(_bytes.length / 2);
    };

    _this.write = function(buffer) {

      var data = _bytes;

      var i = 0;

      while (i + 1 < data.length) {

        var c = ( (0xff & data[i]) << 8) | (0xff & data[i + 1]);

        if (0x8140 <= c && c <= 0x9FFC) {
          c -= 0x8140;
        } else if (0xE040 <= c && c <= 0xEBBF) {
          c -= 0xC140;
        } else {
          throw 'illegal char at ' + (i + 1) + '/' + c;
        }

        c = ( (c >>> 8) & 0xff) * 0xC0 + (c & 0xff);

        buffer.put(c, 13);

        i += 2;
      }

      if (i < data.length) {
        throw 'illegal char at ' + (i + 1);
      }
    };

    return _this;
  };

  var byteArrayOutputStream = function() {

    var _bytes = [];

    var _this = {};

    _this.writeByte = function(b) {
      _bytes.push(b & 0xff);
    };

    _this.writeShort = function(i) {
      _this.writeByte(i);
      _this.writeByte(i >>> 8);
    };

    _this.writeBytes = function(b, off, len) {
      off = off || 0;
      len = len || b.length;
      for (var i = 0; i < len; i += 1) {
        _this.writeByte(b[i + off]);
      }
    };

    _this.writeString = function(s) {
      for (var i = 0; i < s.length; i += 1) {
        _this.writeByte(s.charCodeAt(i) );
      }
    };

    _this.toByteArray = function() {
      return _bytes;
    };

    _this.toString = function() {
      var s = '';
      s += '[';
      for (var i = 0; i < _bytes.length; i += 1) {
        if (i > 0) {
          s += ',';
        }
        s += _bytes[i];
      }
      s += ']';
      return s;
    };

    return _this;
  };

  var base64EncodeOutputStream = function() {

    var _buffer = 0;
    var _buflen = 0;
    var _length = 0;
    var _base64 = '';

    var _this = {};

    var writeEncoded = function(b) {
      _base64 += String.fromCharCode(encode(b & 0x3f) );
    };

    var encode = function(n) {
      if (n < 0) {
      } else if (n < 26) {
        return 0x41 + n;
      } else if (n < 52) {
        return 0x61 + (n - 26);
      } else if (n < 62) {
        return 0x30 + (n - 52);
      } else if (n == 62) {
        return 0x2b;
      } else if (n == 63) {
        return 0x2f;
      }
      throw 'n:' + n;
    };

    _this.writeByte = function(n) {

      _buffer = (_buffer << 8) | (n & 0xff);
      _buflen += 8;
      _length += 1;

      while (_buflen >= 6) {
        writeEncoded(_buffer >>> (_buflen - 6) );
        _buflen -= 6;
      }
    };

    _this.flush = function() {

      if (_buflen > 0) {
        writeEncoded(_buffer << (6 - _buflen) );
        _buffer = 0;
        _buflen = 0;
      }

      if (_length % 3 != 0) {
        var padlen = 3 - _length % 3;
        for (var i = 0; i < padlen; i += 1) {
          _base64 += '=';
        }
      }
    };

    _this.toString = function() {
      return _base64;
    };

    return _this;
  };

  var base64DecodeInputStream = function(str) {

    var _str = str;
    var _pos = 0;
    var _buffer = 0;
    var _buflen = 0;

    var _this = {};

    _this.read = function() {

      while (_buflen < 8) {

        if (_pos >= _str.length) {
          if (_buflen == 0) {
            return -1;
          }
          throw 'unexpected end of file./' + _buflen;
        }

        var c = _str.charAt(_pos);
        _pos += 1;

        if (c == '=') {
          _buflen = 0;
          return -1;
        } else if (c.match(/^\s$/) ) {
          continue;
        }

        _buffer = (_buffer << 6) | decode(c.charCodeAt(0) );
        _buflen += 6;
      }

      var n = (_buffer >>> (_buflen - 8) ) & 0xff;
      _buflen -= 8;
      return n;
    };

    var decode = function(c) {
      if (0x41 <= c && c <= 0x5a) {
        return c - 0x41;
      } else if (0x61 <= c && c <= 0x7a) {
        return c - 0x61 + 26;
      } else if (0x30 <= c && c <= 0x39) {
        return c - 0x30 + 52;
      } else if (c == 0x2b) {
        return 62;
      } else if (c == 0x2f) {
        return 63;
      } else {
        throw 'c:' + c;
      }
    };

    return _this;
  };

  var gifImage = function(width, height) {

    var _width = width;
    var _height = height;
    var _data = new Array(width * height);

    var _this = {};

    _this.setPixel = function(x, y, pixel) {
      _data[y * _width + x] = pixel;
    };

    _this.write = function(out) {

      out.writeString('GIF87a');

      out.writeShort(_width);
      out.writeShort(_height);

      out.writeByte(0x80); // 2bit
      out.writeByte(0);
      out.writeByte(0);
      out.writeByte(0x00);
      out.writeByte(0x00);
      out.writeByte(0x00);
      out.writeByte(0xff);
      out.writeByte(0xff);
      out.writeByte(0xff);

      out.writeString(',');
      out.writeShort(0);
      out.writeShort(0);
      out.writeShort(_width);
      out.writeShort(_height);
      out.writeByte(0);

      var lzwMinCodeSize = 2;
      var raster = getLZWRaster(lzwMinCodeSize);

      out.writeByte(lzwMinCodeSize);

      var offset = 0;

      while (raster.length - offset > 255) {
        out.writeByte(255);
        out.writeBytes(raster, offset, 255);
        offset += 255;
      }

      out.writeByte(raster.length - offset);
      out.writeBytes(raster, offset, raster.length - offset);
      out.writeByte(0x00);
      out.writeString(';');
    };

    var bitOutputStream = function(out) {

      var _out = out;
      var _bitLength = 0;
      var _bitBuffer = 0;

      var _this = {};

      _this.write = function(data, length) {

        if ( (data >>> length) != 0) {
          throw 'length over';
        }

        while (_bitLength + length >= 8) {
          _out.writeByte(0xff & ( (data << _bitLength) | _bitBuffer) );
          length -= (8 - _bitLength);
          data >>>= (8 - _bitLength);
          _bitBuffer = 0;
          _bitLength = 0;
        }

        _bitBuffer = (data << _bitLength) | _bitBuffer;
        _bitLength = _bitLength + length;
      };

      _this.flush = function() {
        if (_bitLength > 0) {
          _out.writeByte(_bitBuffer);
        }
      };

      return _this;
    };

    var getLZWRaster = function(lzwMinCodeSize) {

      var clearCode = 1 << lzwMinCodeSize;
      var endCode = (1 << lzwMinCodeSize) + 1;
      var bitLength = lzwMinCodeSize + 1;
      var table = lzwTable();

      for (var i = 0; i < clearCode; i += 1) {
        table.add(String.fromCharCode(i) );
      }
      table.add(String.fromCharCode(clearCode) );
      table.add(String.fromCharCode(endCode) );

      var byteOut = byteArrayOutputStream();
      var bitOut = bitOutputStream(byteOut);
      bitOut.write(clearCode, bitLength);

      var dataIndex = 0;

      var s = String.fromCharCode(_data[dataIndex]);
      dataIndex += 1;

      while (dataIndex < _data.length) {

        var c = String.fromCharCode(_data[dataIndex]);
        dataIndex += 1;

        if (table.contains(s + c) ) {

          s = s + c;

        } else {

          bitOut.write(table.indexOf(s), bitLength);

          if (table.size() < 0xfff) {

            if (table.size() == (1 << bitLength) ) {
              bitLength += 1;
            }

            table.add(s + c);
          }

          s = c;
        }
      }

      bitOut.write(table.indexOf(s), bitLength);
      bitOut.write(endCode, bitLength);

      bitOut.flush();

      return byteOut.toByteArray();
    };

    var lzwTable = function() {

      var _map = {};
      var _size = 0;

      var _this = {};

      _this.add = function(key) {
        if (_this.contains(key) ) {
          throw 'dup key:' + key;
        }
        _map[key] = _size;
        _size += 1;
      };

      _this.size = function() {
        return _size;
      };

      _this.indexOf = function(key) {
        return _map[key];
      };

      _this.contains = function(key) {
        return typeof _map[key] != 'undefined';
      };

      return _this;
    };

    return _this;
  };

  var createDataURL = function(width, height, getPixel) {
    var gif = gifImage(width, height);
    for (var y = 0; y < height; y += 1) {
      for (var x = 0; x < width; x += 1) {
        gif.setPixel(x, y, getPixel(x, y) );
      }
    }

    var b = byteArrayOutputStream();
    gif.write(b);

    var base64 = base64EncodeOutputStream();
    var bytes = b.toByteArray();
    for (var i = 0; i < bytes.length; i += 1) {
      base64.writeByte(bytes[i]);
    }
    base64.flush();

    return 'data:image/gif;base64,' + base64;
  };

  return qrcode;
}();
!function() {

  qrcode.stringToBytesFuncs['UTF-8'] = function(s) {
    function toUTF8Array(str) {
      var utf8 = [];
      for (var i=0; i < str.length; i++) {
        var charcode = str.charCodeAt(i);
        if (charcode < 0x80) utf8.push(charcode);
        else if (charcode < 0x800) {
          utf8.push(0xc0 | (charcode >> 6),
              0x80 | (charcode & 0x3f));
        }
        else if (charcode < 0xd800 || charcode >= 0xe000) {
          utf8.push(0xe0 | (charcode >> 12),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
        else {
          i++;
          charcode = 0x10000 + (((charcode & 0x3ff)<<10)
            | (str.charCodeAt(i) & 0x3ff));
          utf8.push(0xf0 | (charcode >>18),
              0x80 | ((charcode>>12) & 0x3f),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
      }
      return utf8;
    }
    return toUTF8Array(s);
  };

}();

(function (factory) {
  if (typeof define === 'function' && define.amd) {
      define([], factory);
  } else if (typeof exports === 'object') {
      module.exports = factory();
  }
}(function () {
    return qrcode;
}));

var T={"w":60,"h":40,"b":3,"items":[[[0.4,0.3,0.3,1],"M-3 43L63 43L63 -3L-3 -3Z"],[[0,0.68,1,0],"M8.544 2.904L8.144 5.252L9.388 5.179L8.665 7.284L9.915 7.327L9.608 7.867L8.47 8.343L8.501 8.242L7.173 8.368L7.927 6.209L6.66 6.293Z"],[[0,0.68,1,0],"M8.884 9.1L7.387 11.696L8.161 9.362Z"],[[0,0,0,0],"M9.104 8.819C6.655 9.765 4.425 9.9 4.124 9.12C3.913 8.574 4.704 7.721 6.041 6.935C5.072 7.557 4.521 8.202 4.684 8.63C4.943 9.297 6.852 9.182 8.946 8.371C11.041 7.563 12.53 6.364 12.271 5.697C12.113 5.286 11.325 5.17 10.253 5.336C11.697 5.055 12.786 5.164 12.989 5.694C13.293 6.474 11.55 7.873 9.104 8.819Z"],[[0,0,0,0],"M15.68 7.1L18.171 7.1L18.171 6.405L16.531 6.405L16.531 5.624L18.043 5.624L18.043 4.944L16.531 4.944L16.531 4.201L18.173 4.201L18.173 3.507L15.68 3.507ZM18.692 7.1L21.045 7.1L21.045 6.405L19.543 6.405L19.543 3.507L18.692 3.507ZM21.484 7.1L23.976 7.1L23.976 6.405L22.336 6.405L22.336 5.624L23.848 5.624L23.848 4.944L22.336 4.944L22.336 4.201L23.978 4.201L23.978 3.507L21.484 3.507ZM26.115 7.148C27.091 7.148 27.639 6.473 27.704 5.832L26.843 5.832C26.783 6.181 26.517 6.401 26.131 6.401C25.615 6.401 25.285 6.027 25.285 5.306C25.285 4.609 25.608 4.206 26.136 4.206C26.522 4.206 26.785 4.426 26.84 4.775L27.701 4.775C27.603 3.938 26.968 3.459 26.115 3.459C25.157 3.459 24.414 4.119 24.414 5.306C24.414 6.485 25.143 7.148 26.115 7.148ZM28.049 4.201L29.136 4.201L29.136 7.1L29.985 7.1L29.985 4.201L31.073 4.201L31.073 3.507L28.049 3.507ZM31.512 7.1L32.363 7.1L32.363 5.863L32.826 5.863L33.484 7.1L34.418 7.1L33.668 5.728C34.066 5.549 34.292 5.197 34.292 4.7C34.292 3.967 33.793 3.507 32.983 3.507L31.512 3.507ZM32.363 5.19L32.363 4.196L32.802 4.196C33.202 4.196 33.41 4.365 33.41 4.7C33.41 5.036 33.202 5.19 32.804 5.19ZM36.412 7.148C37.374 7.148 38.119 6.49 38.119 5.306C38.119 4.119 37.374 3.459 36.412 3.459C35.445 3.459 34.7 4.119 34.7 5.306C34.7 6.485 35.445 7.148 36.412 7.148ZM36.412 6.401C35.889 6.401 35.57 6.015 35.57 5.306C35.57 4.594 35.889 4.206 36.412 4.206C36.933 4.206 37.251 4.592 37.251 5.306C37.251 6.015 36.933 6.401 36.412 6.401ZM39.68 7.1L41.281 7.1C42.077 7.1 42.528 6.676 42.528 6.097C42.528 5.576 42.152 5.25 41.72 5.233L41.72 5.195C42.111 5.115 42.388 4.831 42.388 4.418C42.388 3.876 41.973 3.507 41.17 3.507L39.68 3.507ZM40.531 6.413L40.531 5.54L41.098 5.54C41.433 5.54 41.64 5.721 41.64 6C41.64 6.256 41.462 6.413 41.081 6.413ZM40.531 4.987L40.531 4.187L41.04 4.187C41.334 4.187 41.52 4.339 41.52 4.58C41.52 4.838 41.312 4.987 41.025 4.987ZM44.58 7.148C45.557 7.148 46.104 6.473 46.169 5.832L45.308 5.832C45.248 6.181 44.983 6.401 44.597 6.401C44.081 6.401 43.75 6.027 43.75 5.306C43.75 4.609 44.074 4.206 44.602 4.206C44.988 4.206 45.25 4.426 45.306 4.775L46.167 4.775C46.068 3.938 45.434 3.459 44.58 3.459C43.623 3.459 42.88 4.119 42.88 5.306C42.88 6.485 43.608 7.148 44.58 7.148Z"],[[0,0,0,0],"M15.987 8.752L15.705 8.752L15.705 10.6L15.987 10.6ZM16.648 9.779C16.648 9.559 16.785 9.434 16.971 9.434C17.152 9.434 17.264 9.553 17.264 9.753L17.264 10.6L17.536 10.6L17.536 9.719C17.536 9.377 17.348 9.196 17.065 9.196C16.869 9.196 16.724 9.284 16.637 9.48L16.636 9.213L16.376 9.213L16.376 10.6L16.648 10.6ZM18.484 11.148C18.839 11.148 19.11 10.984 19.11 10.62L19.11 9.213L18.844 9.213L18.844 9.439L18.824 9.439C18.775 9.352 18.677 9.196 18.422 9.196C18.088 9.196 17.839 9.459 17.839 9.902C17.839 10.345 18.092 10.579 18.418 10.579C18.671 10.579 18.767 10.439 18.815 10.348L18.839 10.348L18.839 10.619C18.839 10.832 18.694 10.929 18.483 10.929C18.26 10.929 18.173 10.818 18.123 10.739L17.895 10.847C17.973 11.014 18.163 11.148 18.484 11.148ZM18.482 10.352C18.243 10.352 18.118 10.168 18.118 9.898C18.118 9.634 18.24 9.428 18.482 9.428C18.716 9.428 18.84 9.62 18.84 9.898C18.84 10.182 18.712 10.352 18.482 10.352ZM20.075 10.629C20.372 10.629 20.584 10.483 20.649 10.268L20.393 10.207C20.344 10.336 20.23 10.403 20.078 10.403C19.851 10.403 19.697 10.258 19.687 9.99L20.671 9.99L20.671 9.893C20.671 9.393 20.368 9.196 20.052 9.196C19.663 9.196 19.413 9.49 19.413 9.917C19.413 10.347 19.666 10.629 20.075 10.629ZM19.688 9.786C19.703 9.587 19.835 9.422 20.053 9.422C20.262 9.422 20.38 9.568 20.4 9.786ZM21.242 9.779C21.242 9.559 21.379 9.434 21.565 9.434C21.746 9.434 21.857 9.553 21.857 9.753L21.857 10.6L22.13 10.6L22.13 9.719C22.13 9.377 21.942 9.196 21.659 9.196C21.463 9.196 21.318 9.284 21.231 9.48L21.23 9.213L20.969 9.213L20.969 10.6L21.242 10.6ZM22.497 10.6L22.77 10.6L22.77 9.213L22.497 9.213ZM22.635 9.001C22.729 9.001 22.807 8.929 22.807 8.84C22.807 8.75 22.729 8.678 22.635 8.678C22.541 8.678 22.463 8.75 22.463 8.84C22.463 8.929 22.541 9.001 22.635 9.001ZM23.735 10.629C24.032 10.629 24.244 10.483 24.309 10.268L24.053 10.207C24.004 10.336 23.89 10.403 23.738 10.403C23.511 10.403 23.357 10.258 23.347 9.99L24.33 9.99L24.33 9.893C24.33 9.393 24.028 9.196 23.712 9.196C23.323 9.196 23.073 9.49 23.073 9.917C23.073 10.347 23.326 10.629 23.735 10.629ZM23.348 9.786C23.363 9.587 23.495 9.422 23.713 9.422C23.922 9.422 24.04 9.568 24.06 9.786ZM24.629 10.6L24.902 10.6L24.902 9.758C24.902 9.576 25.041 9.447 25.232 9.447C25.289 9.447 25.355 9.457 25.375 9.461L25.375 9.201C25.346 9.197 25.294 9.194 25.259 9.194C25.097 9.194 24.959 9.285 24.908 9.437L24.894 9.437L24.894 9.213L24.629 9.213ZM25.612 10.6L25.884 10.6L25.884 9.213L25.612 9.213ZM25.639 9.034L25.847 9.034L26.093 8.663L25.811 8.663ZM26.64 10.631C26.864 10.631 26.996 10.518 27.049 10.41L27.063 10.41L27.063 10.6L27.327 10.6L27.327 9.68C27.327 9.279 27.008 9.196 26.785 9.196C26.538 9.196 26.305 9.293 26.211 9.541L26.467 9.608C26.506 9.514 26.608 9.418 26.789 9.418C26.962 9.418 27.054 9.507 27.054 9.661L27.054 9.669C27.054 9.767 26.949 9.765 26.704 9.794C26.443 9.824 26.171 9.893 26.171 10.208C26.171 10.481 26.376 10.631 26.64 10.631ZM26.701 10.411C26.548 10.411 26.439 10.343 26.439 10.212C26.439 10.069 26.565 10.017 26.719 9.996C26.803 9.985 27.014 9.963 27.055 9.923L27.055 10.1C27.055 10.263 26.923 10.411 26.701 10.411ZM28.353 11.099C28.386 11.113 28.458 11.128 28.544 11.128C28.767 11.128 28.904 11.014 28.989 10.792L29.592 9.213L29.299 9.213L29.02 10.001C28.976 10.121 28.945 10.242 28.914 10.361C28.885 10.242 28.856 10.123 28.814 10.001L28.54 9.213L28.245 9.213L28.772 10.606L28.742 10.708C28.691 10.886 28.592 10.921 28.451 10.884L28.42 10.877ZM31.107 10.629C31.404 10.629 31.616 10.483 31.681 10.268L31.425 10.207C31.376 10.336 31.262 10.403 31.11 10.403C30.883 10.403 30.729 10.258 30.719 9.99L31.702 9.99L31.702 9.893C31.702 9.393 31.4 9.196 31.084 9.196C30.695 9.196 30.445 9.49 30.445 9.917C30.445 10.347 30.698 10.629 31.107 10.629ZM30.72 9.786C30.735 9.587 30.867 9.422 31.085 9.422C31.294 9.422 31.412 9.568 31.432 9.786ZM32.274 8.752L32.001 8.752L32.001 10.6L32.274 10.6ZM33.239 10.629C33.535 10.629 33.748 10.483 33.813 10.268L33.557 10.207C33.508 10.336 33.394 10.403 33.242 10.403C33.015 10.403 32.861 10.258 32.851 9.99L33.834 9.99L33.834 9.893C33.834 9.393 33.532 9.196 33.216 9.196C32.827 9.196 32.577 9.49 32.577 9.917C32.577 10.347 32.83 10.629 33.239 10.629ZM32.852 9.786C32.867 9.587 32.998 9.422 33.217 9.422C33.426 9.422 33.544 9.568 33.564 9.786ZM34.716 10.629C35.008 10.629 35.233 10.471 35.3 10.209L35.042 10.147C35.005 10.297 34.89 10.398 34.717 10.398C34.467 10.398 34.347 10.178 34.347 9.914C34.347 9.646 34.467 9.427 34.717 9.427C34.887 9.427 35 9.525 35.037 9.667L35.297 9.605C35.228 9.349 35.004 9.196 34.716 9.196C34.326 9.196 34.069 9.483 34.069 9.914C34.069 10.342 34.326 10.629 34.716 10.629ZM36.192 9.213L35.915 9.213L35.915 8.884L35.643 8.884L35.643 9.213L35.44 9.213L35.44 9.435L35.643 9.435L35.643 10.248C35.643 10.483 35.788 10.619 36.04 10.619C36.103 10.619 36.172 10.61 36.231 10.59L36.182 10.372C36.149 10.379 36.095 10.387 36.067 10.387C35.959 10.387 35.915 10.337 35.915 10.225L35.915 9.435L36.192 9.435ZM36.464 10.6L36.737 10.6L36.737 9.758C36.737 9.576 36.875 9.447 37.066 9.447C37.123 9.447 37.189 9.457 37.209 9.461L37.209 9.201C37.181 9.197 37.128 9.194 37.094 9.194C36.931 9.194 36.794 9.285 36.743 9.437L36.728 9.437L36.728 9.213L36.464 9.213ZM37.446 10.6L37.719 10.6L37.719 9.213L37.446 9.213ZM37.584 9.001C37.678 9.001 37.756 8.929 37.756 8.84C37.756 8.75 37.678 8.678 37.584 8.678C37.489 8.678 37.411 8.75 37.411 8.84C37.411 8.929 37.489 9.001 37.584 9.001ZM38.669 10.629C38.96 10.629 39.186 10.471 39.253 10.209L38.995 10.147C38.958 10.297 38.842 10.398 38.67 10.398C38.42 10.398 38.299 10.178 38.299 9.914C38.299 9.646 38.42 9.427 38.67 9.427C38.84 9.427 38.953 9.525 38.99 9.667L39.249 9.605C39.181 9.349 38.957 9.196 38.669 9.196C38.278 9.196 38.021 9.483 38.021 9.914C38.021 10.342 38.278 10.629 38.669 10.629ZM39.552 10.6L39.825 10.6L39.825 9.213L39.552 9.213ZM39.69 9.001C39.784 9.001 39.862 8.929 39.862 8.84C39.862 8.75 39.784 8.678 39.69 8.678C39.595 8.678 39.517 8.75 39.517 8.84C39.517 8.929 39.595 9.001 39.69 9.001ZM40.708 10.627C40.958 10.627 41.059 10.471 41.107 10.383L41.129 10.383L41.129 10.6L41.395 10.6L41.395 8.752L41.122 8.752L41.122 9.439L41.107 9.439C41.06 9.354 40.966 9.196 40.708 9.196C40.374 9.196 40.127 9.459 40.127 9.91C40.127 10.358 40.37 10.627 40.708 10.627ZM40.767 10.395C40.53 10.395 40.406 10.183 40.406 9.908C40.406 9.635 40.527 9.428 40.767 9.428C41.002 9.428 41.127 9.62 41.127 9.908C41.127 10.197 40.999 10.395 40.767 10.395ZM42.15 10.631C42.375 10.631 42.506 10.518 42.559 10.41L42.573 10.41L42.573 10.6L42.837 10.6L42.837 9.68C42.837 9.279 42.519 9.196 42.295 9.196C42.048 9.196 41.815 9.293 41.721 9.541L41.978 9.608C42.016 9.514 42.118 9.418 42.299 9.418C42.473 9.418 42.564 9.507 42.564 9.661L42.564 9.669C42.564 9.767 42.459 9.765 42.215 9.794C41.953 9.824 41.681 9.893 41.681 10.208C41.681 10.481 41.886 10.631 42.15 10.631ZM42.211 10.411C42.058 10.411 41.949 10.343 41.949 10.212C41.949 10.069 42.076 10.017 42.23 9.996C42.314 9.985 42.525 9.963 42.566 9.923L42.566 10.1C42.566 10.263 42.433 10.411 42.211 10.411ZM43.72 10.627C43.971 10.627 44.071 10.471 44.12 10.383L44.142 10.383L44.142 10.6L44.407 10.6L44.407 8.752L44.135 8.752L44.135 9.439L44.12 9.439C44.073 9.354 43.978 9.196 43.72 9.196C43.387 9.196 43.14 9.459 43.14 9.91C43.14 10.358 43.383 10.627 43.72 10.627ZM43.78 10.395C43.543 10.395 43.419 10.183 43.419 9.908C43.419 9.635 43.539 9.428 43.78 9.428C44.014 9.428 44.139 9.62 44.139 9.908C44.139 10.197 44.012 10.395 43.78 10.395Z"],[[0,0.68,1,0],"M4.302 18L6.539 18L6.539 17.433L4.985 17.433L4.985 16.594L6.418 16.594L6.418 16.036L4.985 16.036L4.985 15.23L6.535 15.23L6.535 14.663L4.302 14.663ZM8.067 18.049C8.723 18.049 9.186 17.72 9.186 17.227C9.186 16.871 8.953 16.65 8.47 16.551L8.02 16.462C7.782 16.412 7.697 16.325 7.697 16.2C7.697 16.05 7.867 15.947 8.087 15.947C8.331 15.947 8.472 16.067 8.526 16.238L9.121 16.132C9.027 15.725 8.671 15.465 8.078 15.465C7.444 15.465 7.025 15.761 7.025 16.242C7.025 16.616 7.263 16.853 7.746 16.952L8.179 17.042C8.398 17.086 8.501 17.167 8.501 17.299C8.501 17.449 8.342 17.557 8.087 17.557C7.811 17.557 7.65 17.442 7.585 17.207L6.96 17.315C7.048 17.781 7.462 18.049 8.067 18.049ZM10.76 18.049C11.361 18.049 11.784 17.725 11.878 17.198L11.253 17.084C11.199 17.355 11.027 17.521 10.767 17.521C10.409 17.521 10.221 17.205 10.221 16.757C10.221 16.305 10.409 15.994 10.767 15.994C11.027 15.994 11.193 16.155 11.249 16.415L11.873 16.298C11.779 15.783 11.354 15.465 10.76 15.465C10.006 15.465 9.536 15.985 9.536 16.759C9.536 17.53 10.006 18.049 10.76 18.049ZM13.038 18.049C13.407 18.049 13.649 17.886 13.77 17.653L13.793 17.653L13.793 18L14.428 18L14.428 16.314C14.428 15.707 13.904 15.465 13.367 15.465C12.807 15.465 12.404 15.714 12.276 16.148L12.892 16.251C12.946 16.09 13.105 15.962 13.365 15.962C13.616 15.962 13.757 16.083 13.757 16.296L13.757 16.307C13.757 16.471 13.58 16.488 13.15 16.531C12.657 16.578 12.205 16.739 12.205 17.299C12.205 17.794 12.561 18.049 13.038 18.049ZM13.228 17.577C13.007 17.577 12.85 17.476 12.85 17.281C12.85 17.08 13.015 16.983 13.264 16.948C13.412 16.927 13.678 16.892 13.761 16.833L13.761 17.104C13.761 17.369 13.542 17.577 13.228 17.577ZM15.674 16.551C15.674 16.22 15.873 16.027 16.159 16.027C16.442 16.027 16.612 16.213 16.612 16.524L16.612 18L17.284 18L17.284 16.408C17.284 15.821 16.943 15.465 16.424 15.465C16.039 15.465 15.785 15.664 15.644 16.014L15.635 15.496L15.002 15.496L15.002 18L15.674 18ZM18.988 18.049C19.57 18.049 19.969 17.778 20.092 17.362L19.483 17.248C19.411 17.44 19.234 17.543 18.999 17.543C18.661 17.543 18.432 17.333 18.417 16.923L20.13 16.923L20.13 16.735C20.13 15.879 19.608 15.465 18.954 15.465C18.222 15.465 17.752 15.989 17.752 16.762C17.752 17.552 18.222 18.049 18.988 18.049ZM18.421 16.502C18.448 16.193 18.641 15.971 18.961 15.971C19.272 15.971 19.449 16.175 19.483 16.502ZM21.287 18.049C21.657 18.049 21.899 17.886 22.02 17.653L22.042 17.653L22.042 18L22.678 18L22.678 16.314C22.678 15.707 22.154 15.465 21.617 15.465C21.057 15.465 20.654 15.714 20.526 16.148L21.142 16.251C21.196 16.09 21.355 15.962 21.614 15.962C21.865 15.962 22.006 16.083 22.006 16.296L22.006 16.307C22.006 16.471 21.829 16.488 21.399 16.531C20.907 16.578 20.454 16.739 20.454 17.299C20.454 17.794 20.811 18.049 21.287 18.049ZM21.478 17.577C21.256 17.577 21.099 17.476 21.099 17.281C21.099 17.08 21.265 16.983 21.514 16.948C21.661 16.927 21.928 16.892 22.011 16.833L22.011 17.104C22.011 17.369 21.791 17.577 21.478 17.577ZM21.379 15.178L21.85 15.178L22.313 14.482L21.691 14.482Z"],[[0,0,0,0],"M4.204 22.319L4.59 22.319L4.59 21.438L4.606 21.438C4.665 21.558 4.794 21.73 5.078 21.73C5.471 21.73 5.763 21.419 5.763 20.875C5.763 20.324 5.462 20.023 5.08 20.023C4.785 20.023 4.664 20.201 4.606 20.318L4.581 20.318L4.581 20.044L4.204 20.044ZM4.975 21.413C4.723 21.413 4.582 21.196 4.582 20.873C4.582 20.55 4.72 20.34 4.975 20.34C5.235 20.34 5.367 20.565 5.367 20.873C5.367 21.184 5.233 21.413 4.975 21.413ZM6.56 21.734C6.818 21.734 6.975 21.614 7.047 21.472L7.062 21.472L7.062 21.7L7.431 21.7L7.431 20.593C7.431 20.152 7.066 20.023 6.755 20.023C6.424 20.023 6.151 20.164 6.053 20.456L6.41 20.528C6.45 20.419 6.564 20.319 6.757 20.319C6.945 20.319 7.046 20.414 7.046 20.576L7.046 20.583C7.046 20.697 6.924 20.702 6.637 20.733C6.317 20.767 6.006 20.862 6.006 21.235C6.006 21.561 6.244 21.734 6.56 21.734ZM6.659 21.448C6.496 21.448 6.379 21.374 6.379 21.23C6.379 21.079 6.509 21.016 6.683 20.992C6.782 20.979 6.997 20.952 7.049 20.91L7.049 21.106C7.049 21.29 6.896 21.448 6.659 21.448ZM7.84 21.7L8.225 21.7L8.225 20.725C8.225 20.515 8.383 20.367 8.598 20.367C8.666 20.367 8.748 20.377 8.78 20.386L8.78 20.032C8.743 20.026 8.683 20.022 8.64 20.022C8.45 20.022 8.29 20.13 8.231 20.321L8.213 20.321L8.213 20.044L7.84 20.044ZM9.506 21.734C9.764 21.734 9.921 21.614 9.994 21.472L10.009 21.472L10.009 21.7L10.377 21.7L10.377 20.593C10.377 20.152 10.013 20.023 9.702 20.023C9.37 20.023 9.097 20.164 9 20.456L9.357 20.528C9.397 20.419 9.511 20.319 9.703 20.319C9.891 20.319 9.992 20.414 9.992 20.576L9.992 20.583C9.992 20.697 9.871 20.702 9.583 20.733C9.263 20.767 8.952 20.862 8.952 21.235C8.952 21.561 9.191 21.734 9.506 21.734ZM9.606 21.448C9.443 21.448 9.326 21.374 9.326 21.23C9.326 21.079 9.456 21.016 9.629 20.992C9.729 20.979 9.943 20.952 9.995 20.91L9.995 21.106C9.995 21.29 9.843 21.448 9.606 21.448ZM12.02 21.7L12.451 21.7L13.071 20.044L12.662 20.044L12.361 20.944C12.312 21.091 12.277 21.239 12.241 21.389C12.204 21.238 12.167 21.091 12.118 20.944L11.816 20.044L11.404 20.044ZM14.063 21.734C14.432 21.734 14.69 21.558 14.77 21.29L14.416 21.217C14.364 21.358 14.236 21.432 14.068 21.432C13.82 21.432 13.653 21.275 13.642 20.98L14.795 20.98L14.795 20.859C14.795 20.278 14.442 20.023 14.038 20.023C13.564 20.023 13.259 20.373 13.259 20.882C13.259 21.401 13.564 21.734 14.063 21.734ZM13.644 20.718C13.662 20.497 13.804 20.325 14.039 20.325C14.269 20.325 14.398 20.481 14.42 20.718ZM15.125 21.7L15.51 21.7L15.51 20.725C15.51 20.515 15.669 20.367 15.884 20.367C15.952 20.367 16.033 20.377 16.066 20.386L16.066 20.032C16.029 20.026 15.968 20.022 15.925 20.022C15.736 20.022 15.576 20.13 15.516 20.321L15.499 20.321L15.499 20.044L15.125 20.044ZM17.479 19.493L17.094 19.493L17.094 21.7L17.479 21.7ZM18.35 21.734C18.608 21.734 18.765 21.614 18.838 21.472L18.852 21.472L18.852 21.7L19.221 21.7L19.221 20.593C19.221 20.152 18.857 20.023 18.546 20.023C18.214 20.023 17.941 20.164 17.844 20.456L18.201 20.528C18.241 20.419 18.355 20.319 18.547 20.319C18.735 20.319 18.836 20.414 18.836 20.576L18.836 20.583C18.836 20.697 18.715 20.702 18.427 20.733C18.107 20.767 17.796 20.862 17.796 21.235C17.796 21.561 18.035 21.734 18.35 21.734ZM18.449 21.448C18.287 21.448 18.17 21.374 18.17 21.23C18.17 21.079 18.3 21.016 18.473 20.992C18.572 20.979 18.787 20.952 18.839 20.91L18.839 21.106C18.839 21.29 18.687 21.448 18.449 21.448Z"],[[0,0,0,0],"M4.815 25.03C5.101 25.03 5.228 24.858 5.289 24.738L5.313 24.738L5.313 25L5.69 25L5.69 22.793L5.305 22.793L5.305 23.618L5.289 23.618C5.23 23.501 5.108 23.323 4.813 23.323C4.431 23.323 4.132 23.624 4.132 24.175C4.132 24.719 4.422 25.03 4.815 25.03ZM4.92 24.713C4.662 24.713 4.526 24.484 4.526 24.173C4.526 23.865 4.659 23.64 4.92 23.64C5.173 23.64 5.313 23.85 5.313 24.173C5.313 24.496 5.17 24.713 4.92 24.713ZM6.816 25.034C7.299 25.034 7.609 24.69 7.609 24.181C7.609 23.665 7.299 23.323 6.816 23.323C6.333 23.323 6.025 23.665 6.025 24.181C6.025 24.69 6.333 25.034 6.816 25.034ZM6.816 24.721C6.548 24.721 6.418 24.482 6.418 24.179C6.418 23.874 6.548 23.636 6.816 23.636C7.086 23.636 7.218 23.874 7.218 24.179C7.218 24.482 7.086 24.721 6.816 24.721ZM8.663 25.034C9.035 25.034 9.311 24.833 9.382 24.502L9.022 24.427C8.982 24.606 8.856 24.721 8.666 24.721C8.398 24.721 8.265 24.486 8.265 24.179C8.265 23.87 8.398 23.636 8.666 23.636C8.853 23.636 8.976 23.747 9.017 23.919L9.377 23.843C9.306 23.52 9.032 23.323 8.663 23.323C8.18 23.323 7.872 23.665 7.872 24.181C7.872 24.69 8.18 25.034 8.663 25.034ZM10.28 25.021C10.52 25.021 10.693 24.905 10.792 24.668L10.795 25L11.161 25L11.161 23.344L10.774 23.344L10.774 24.314C10.774 24.554 10.626 24.693 10.422 24.693C10.22 24.693 10.097 24.56 10.097 24.338L10.097 23.344L9.712 23.344L9.712 24.397C9.712 24.796 9.939 25.021 10.28 25.021ZM11.57 25L11.955 25L11.955 23.985C11.955 23.765 12.094 23.646 12.263 23.646C12.426 23.646 12.543 23.756 12.543 23.925L12.543 25L12.919 25L12.919 23.96C12.919 23.775 13.034 23.646 13.22 23.646C13.379 23.646 13.506 23.738 13.506 23.942L13.506 25L13.893 25L13.893 23.883C13.893 23.516 13.665 23.317 13.367 23.317C13.134 23.317 12.927 23.439 12.838 23.677C12.767 23.442 12.626 23.317 12.413 23.317C12.216 23.317 12.029 23.424 11.943 23.659L11.931 23.344L11.57 23.344ZM15.033 25.034C15.402 25.034 15.66 24.858 15.74 24.59L15.386 24.517C15.334 24.658 15.207 24.732 15.038 24.732C14.79 24.732 14.623 24.575 14.613 24.28L15.765 24.28L15.765 24.159C15.765 23.578 15.413 23.323 15.008 23.323C14.534 23.323 14.229 23.673 14.229 24.182C14.229 24.701 14.534 25.034 15.033 25.034ZM14.614 24.018C14.632 23.797 14.774 23.625 15.01 23.625C15.239 23.625 15.368 23.781 15.39 24.018ZM16.481 24.03C16.481 23.79 16.629 23.65 16.835 23.65C17.036 23.65 17.158 23.784 17.158 24.006L17.158 25L17.543 25L17.543 23.947C17.543 23.548 17.318 23.323 16.977 23.323C16.734 23.323 16.562 23.442 16.464 23.674L16.46 23.344L16.096 23.344L16.096 25L16.481 25ZM18.718 23.344L18.398 23.344L18.398 22.95L18.012 22.95L18.012 23.344L17.777 23.344L17.777 23.646L18.012 23.646L18.012 24.566C18.012 24.859 18.189 25.022 18.506 25.022C18.587 25.022 18.679 25.012 18.764 24.987L18.703 24.689C18.666 24.698 18.598 24.708 18.562 24.708C18.445 24.708 18.398 24.653 18.398 24.533L18.398 23.646L18.718 23.646ZM19.485 25.034C19.743 25.034 19.9 24.914 19.972 24.772L19.987 24.772L19.987 25L20.356 25L20.356 23.893C20.356 23.452 19.992 23.323 19.681 23.323C19.349 23.323 19.076 23.464 18.978 23.756L19.335 23.828C19.375 23.719 19.489 23.619 19.682 23.619C19.87 23.619 19.971 23.714 19.971 23.876L19.971 23.883C19.971 23.997 19.849 24.002 19.562 24.033C19.242 24.067 18.931 24.162 18.931 24.535C18.931 24.861 19.169 25.034 19.485 25.034ZM19.584 24.748C19.421 24.748 19.304 24.674 19.304 24.53C19.304 24.379 19.435 24.316 19.608 24.292C19.707 24.279 19.922 24.252 19.974 24.21L19.974 24.406C19.974 24.59 19.821 24.748 19.584 24.748ZM21.483 25.034C21.855 25.034 22.131 24.833 22.202 24.502L21.842 24.427C21.802 24.606 21.676 24.721 21.486 24.721C21.218 24.721 21.085 24.486 21.085 24.179C21.085 23.87 21.218 23.636 21.486 23.636C21.673 23.636 21.796 23.747 21.837 23.919L22.197 23.843C22.126 23.52 21.852 23.323 21.483 23.323C21 23.323 20.692 23.665 20.692 24.181C20.692 24.69 21 25.034 21.483 25.034ZM22.532 25L22.917 25L22.917 23.344L22.532 23.344ZM22.725 23.11C22.848 23.11 22.95 23.015 22.95 22.898C22.95 22.781 22.848 22.688 22.725 22.688C22.602 22.688 22.501 22.781 22.501 22.898C22.501 23.015 22.602 23.11 22.725 23.11ZM24.045 25.034C24.528 25.034 24.837 24.69 24.837 24.181C24.837 23.665 24.528 23.323 24.045 23.323C23.562 23.323 23.254 23.665 23.254 24.181C23.254 24.69 23.562 25.034 24.045 25.034ZM24.045 24.721C23.777 24.721 23.646 24.482 23.646 24.179C23.646 23.874 23.777 23.636 24.045 23.636C24.314 23.636 24.446 23.874 24.446 24.179C24.446 24.482 24.314 24.721 24.045 24.721ZM23.898 23.132L24.178 23.132L24.479 22.679L24.104 22.679ZM25.559 24.03C25.559 23.79 25.707 23.65 25.913 23.65C26.114 23.65 26.236 23.784 26.236 24.006L26.236 25L26.621 25L26.621 23.947C26.621 23.548 26.396 23.323 26.055 23.323C25.812 23.323 25.64 23.442 25.542 23.674L25.538 23.344L25.174 23.344L25.174 25L25.559 25Z"],[[0,0,0,0],"M4.47 29L4.743 29L4.987 28.087C5.017 27.974 5.038 27.86 5.06 27.734C5.083 27.867 5.107 27.984 5.134 28.087L5.379 29L5.651 29L6.07 27.46L5.82 27.46L5.598 28.343C5.566 28.477 5.537 28.624 5.51 28.77C5.481 28.624 5.452 28.477 5.417 28.343L5.191 27.46L4.932 27.46L4.704 28.343C4.669 28.478 4.639 28.627 4.611 28.776C4.585 28.627 4.556 28.478 4.523 28.343L4.301 27.46L4.053 27.46ZM6.503 28.316C6.503 28.133 6.617 28.028 6.772 28.028C6.923 28.028 7.016 28.128 7.016 28.294L7.016 29L7.244 29L7.244 28.266C7.244 27.981 7.086 27.83 6.85 27.83C6.692 27.83 6.573 27.899 6.501 28.052L6.501 27.46L6.276 27.46L6.276 29L6.503 29ZM7.873 29.026C8.06 29.026 8.169 28.932 8.214 28.842L8.225 28.842L8.225 29L8.445 29L8.445 28.233C8.445 27.899 8.18 27.83 7.994 27.83C7.788 27.83 7.594 27.911 7.515 28.117L7.729 28.173C7.761 28.095 7.846 28.015 7.997 28.015C8.141 28.015 8.218 28.089 8.218 28.218L8.218 28.224C8.218 28.305 8.13 28.304 7.926 28.328C7.708 28.353 7.482 28.411 7.482 28.673C7.482 28.901 7.652 29.026 7.873 29.026ZM7.923 28.843C7.796 28.843 7.705 28.786 7.705 28.677C7.705 28.558 7.811 28.514 7.939 28.497C8.009 28.487 8.185 28.469 8.219 28.436L8.219 28.583C8.219 28.719 8.108 28.843 7.923 28.843ZM9.245 27.845L9.015 27.845L9.015 27.57L8.787 27.57L8.787 27.845L8.619 27.845L8.619 28.03L8.787 28.03L8.787 28.706C8.787 28.903 8.908 29.016 9.118 29.016C9.171 29.016 9.229 29.008 9.277 28.992L9.237 28.81C9.209 28.816 9.165 28.822 9.141 28.822C9.051 28.822 9.015 28.781 9.015 28.688L9.015 28.03L9.245 28.03ZM9.886 29.024C10.168 29.024 10.362 28.875 10.362 28.664C10.362 28.504 10.261 28.401 10.047 28.352L9.861 28.311C9.734 28.282 9.682 28.236 9.682 28.16C9.682 28.073 9.777 28.01 9.902 28.01C10.039 28.01 10.104 28.082 10.134 28.163L10.338 28.118C10.288 27.947 10.151 27.83 9.9 27.83C9.639 27.83 9.453 27.968 9.453 28.174C9.453 28.34 9.556 28.445 9.771 28.494L9.966 28.538C10.075 28.563 10.128 28.61 10.128 28.684C10.128 28.77 10.035 28.84 9.888 28.84C9.754 28.84 9.666 28.784 9.634 28.663L9.42 28.708C9.461 28.912 9.635 29.024 9.886 29.024ZM10.511 29L10.767 29L10.904 28.594L11.51 28.594L11.651 29L11.906 29L11.348 27.46L11.059 27.46ZM10.971 28.397L11.057 28.143C11.095 28.025 11.143 27.865 11.203 27.645C11.264 27.863 11.31 28.02 11.351 28.143L11.44 28.397ZM12.112 29.432L12.34 29.432L12.34 28.819L12.352 28.819C12.392 28.893 12.476 29.023 12.686 29.023C12.967 29.023 13.168 28.798 13.168 28.425C13.168 28.049 12.963 27.83 12.686 27.83C12.47 27.83 12.392 27.961 12.352 28.033L12.333 28.033L12.333 27.845L12.112 27.845ZM12.635 28.829C12.443 28.829 12.335 28.664 12.335 28.423C12.335 28.184 12.44 28.023 12.635 28.023C12.836 28.023 12.936 28.196 12.936 28.423C12.936 28.653 12.833 28.829 12.635 28.829ZM13.421 29.432L13.648 29.432L13.648 28.819L13.66 28.819C13.701 28.893 13.784 29.023 13.994 29.023C14.275 29.023 14.477 28.798 14.477 28.425C14.477 28.049 14.271 27.83 13.994 27.83C13.778 27.83 13.701 27.961 13.66 28.033L13.642 28.033L13.642 27.845L13.421 27.845ZM13.944 28.829C13.751 28.829 13.644 28.664 13.644 28.423C13.644 28.184 13.748 28.023 13.944 28.023C14.144 28.023 14.244 28.196 14.244 28.423C14.244 28.653 14.141 28.829 13.944 28.829Z"],[[0,0,0,0],"M4.214 32.6L6.029 32.6L6.029 32.168L4.944 32.168L4.944 32.149L5.332 31.766C5.857 31.282 5.995 31.045 5.995 30.757C5.995 30.312 5.633 29.999 5.09 29.999C4.558 29.999 4.189 30.321 4.189 30.821L4.692 30.821C4.692 30.571 4.847 30.419 5.087 30.419C5.316 30.419 5.485 30.561 5.485 30.79C5.485 30.996 5.356 31.141 5.123 31.368L4.214 32.221ZM7.357 32.634C7.929 32.634 8.337 32.319 8.337 31.882C8.337 31.563 8.138 31.334 7.764 31.284L7.764 31.265C8.048 31.21 8.244 31.007 8.244 30.719C8.244 30.318 7.893 29.999 7.366 29.999C6.844 29.999 6.449 30.306 6.443 30.745L6.949 30.745C6.954 30.545 7.138 30.419 7.362 30.419C7.585 30.419 7.734 30.554 7.734 30.752C7.734 30.957 7.561 31.096 7.311 31.096L7.073 31.096L7.073 31.487L7.311 31.487C7.609 31.487 7.79 31.635 7.79 31.847C7.79 32.056 7.612 32.199 7.359 32.199C7.116 32.199 6.93 32.073 6.921 31.88L6.393 31.88C6.4 32.326 6.799 32.634 7.357 32.634ZM8.673 32.144L9.901 32.144L9.901 32.6L10.406 32.6L10.406 32.144L10.727 32.144L10.727 31.72L10.406 31.72L10.406 30.033L9.746 30.033L8.673 31.728ZM9.912 31.72L9.204 31.72L9.204 31.699L9.891 30.612L9.912 30.612ZM12.029 32.634C12.592 32.634 12.978 32.264 12.978 31.747C12.978 31.255 12.637 30.903 12.173 30.903C11.951 30.903 11.758 30.993 11.667 31.117L11.653 31.117L11.72 30.467L12.837 30.467L12.837 30.033L11.285 30.033L11.161 31.38L11.633 31.463C11.712 31.361 11.865 31.294 12.018 31.294C12.282 31.294 12.468 31.486 12.468 31.759C12.468 32.032 12.285 32.218 12.029 32.218C11.808 32.218 11.629 32.082 11.619 31.88L11.107 31.88C11.118 32.319 11.502 32.634 12.029 32.634ZM15.153 32.634C15.72 32.634 16.106 32.261 16.106 31.742C16.106 31.26 15.768 30.914 15.315 30.914C15.035 30.914 14.787 31.048 14.671 31.272L14.654 31.272C14.654 30.765 14.833 30.452 15.172 30.452C15.376 30.452 15.519 30.564 15.562 30.745L16.079 30.745C16.027 30.323 15.677 29.999 15.172 29.999C14.542 29.999 14.137 30.514 14.137 31.377C14.137 32.318 14.632 32.634 15.153 32.634ZM15.15 32.218C14.895 32.218 14.707 32.011 14.707 31.758C14.707 31.506 14.902 31.298 15.153 31.298C15.408 31.298 15.594 31.498 15.594 31.756C15.594 32.018 15.403 32.218 15.15 32.218ZM17.41 32.634C17.973 32.634 18.359 32.264 18.359 31.747C18.359 31.255 18.018 30.903 17.555 30.903C17.333 30.903 17.14 30.993 17.048 31.117L17.035 31.117L17.102 30.467L18.218 30.467L18.218 30.033L16.666 30.033L16.542 31.38L17.014 31.463C17.093 31.361 17.246 31.294 17.4 31.294C17.663 31.294 17.849 31.486 17.849 31.759C17.849 32.032 17.667 32.218 17.41 32.218C17.19 32.218 17.01 32.082 17 31.88L16.488 31.88C16.499 32.319 16.883 32.634 17.41 32.634ZM19.93 31.337L18.762 31.337L18.762 31.751L19.93 31.751ZM21.306 32.634C21.878 32.634 22.287 32.319 22.287 31.882C22.287 31.563 22.087 31.334 21.713 31.284L21.713 31.265C21.997 31.21 22.194 31.007 22.194 30.719C22.194 30.318 21.842 29.999 21.315 29.999C20.793 29.999 20.399 30.306 20.392 30.745L20.898 30.745C20.903 30.545 21.088 30.419 21.312 30.419C21.534 30.419 21.684 30.554 21.684 30.752C21.684 30.957 21.51 31.096 21.26 31.096L21.022 31.096L21.022 31.487L21.26 31.487C21.558 31.487 21.739 31.635 21.739 31.847C21.739 32.056 21.561 32.199 21.308 32.199C21.065 32.199 20.879 32.073 20.871 31.88L20.342 31.88C20.349 32.326 20.748 32.634 21.306 32.634ZM22.662 32.6L24.478 32.6L24.478 32.168L23.392 32.168L23.392 32.149L23.78 31.766C24.305 31.282 24.443 31.045 24.443 30.757C24.443 30.312 24.081 29.999 23.539 29.999C23.007 29.999 22.638 30.321 22.638 30.821L23.141 30.821C23.141 30.571 23.296 30.419 23.535 30.419C23.765 30.419 23.933 30.561 23.933 30.79C23.933 30.996 23.804 31.141 23.572 31.368L22.662 32.221ZM24.845 32.144L26.073 32.144L26.073 32.6L26.577 32.6L26.577 32.144L26.898 32.144L26.898 31.72L26.577 31.72L26.577 30.033L25.918 30.033L24.845 31.728ZM26.083 31.72L25.375 31.72L25.375 31.699L26.062 30.612L26.083 30.612ZM28.2 32.634C28.763 32.634 29.149 32.264 29.149 31.747C29.149 31.255 28.808 30.903 28.345 30.903C28.123 30.903 27.93 30.993 27.838 31.117L27.825 31.117L27.892 30.467L29.008 30.467L29.008 30.033L27.456 30.033L27.332 31.38L27.804 31.463C27.883 31.361 28.036 31.294 28.19 31.294C28.453 31.294 28.639 31.486 28.639 31.759C28.639 32.032 28.457 32.218 28.2 32.218C27.98 32.218 27.8 32.082 27.79 31.88L27.279 31.88C27.289 32.319 27.673 32.634 28.2 32.634Z"],[[0,0,0,0],"M4.806 36.029C5.123 36.029 5.345 35.878 5.414 35.647L5.109 35.584C5.064 35.706 4.955 35.769 4.809 35.769C4.597 35.769 4.453 35.634 4.444 35.381L5.435 35.381L5.435 35.276C5.435 34.776 5.132 34.557 4.784 34.557C4.376 34.557 4.113 34.858 4.113 35.296C4.113 35.743 4.376 36.029 4.806 36.029ZM4.445 35.155C4.46 34.965 4.583 34.817 4.785 34.817C4.983 34.817 5.094 34.951 5.113 35.155ZM6.051 34.101L5.72 34.101L5.72 36L6.051 36ZM7.032 36.029C7.35 36.029 7.572 35.878 7.641 35.647L7.336 35.584C7.291 35.706 7.182 35.769 7.036 35.769C6.823 35.769 6.679 35.634 6.67 35.381L7.662 35.381L7.662 35.276C7.662 34.776 7.359 34.557 7.011 34.557C6.603 34.557 6.34 34.858 6.34 35.296C6.34 35.743 6.603 36.029 7.032 36.029ZM6.672 35.155C6.687 34.965 6.809 34.817 7.012 34.817C7.21 34.817 7.321 34.951 7.34 35.155ZM8.565 36.029C8.885 36.029 9.122 35.856 9.183 35.572L8.873 35.507C8.839 35.661 8.73 35.76 8.567 35.76C8.336 35.76 8.222 35.558 8.222 35.294C8.222 35.027 8.336 34.826 8.567 34.826C8.728 34.826 8.834 34.922 8.869 35.069L9.179 35.004C9.118 34.727 8.882 34.557 8.565 34.557C8.149 34.557 7.884 34.852 7.884 35.295C7.884 35.734 8.149 36.029 8.565 36.029ZM10.126 34.575L9.851 34.575L9.851 34.236L9.519 34.236L9.519 34.575L9.317 34.575L9.317 34.835L9.519 34.835L9.519 35.627C9.519 35.879 9.671 36.019 9.944 36.019C10.014 36.019 10.093 36.01 10.166 35.989L10.113 35.732C10.082 35.74 10.023 35.749 9.992 35.749C9.892 35.749 9.851 35.702 9.851 35.598L9.851 34.835L10.126 34.835ZM10.389 36L10.72 36L10.72 35.161C10.72 34.98 10.857 34.853 11.041 34.853C11.1 34.853 11.17 34.862 11.198 34.869L11.198 34.565C11.166 34.56 11.114 34.556 11.077 34.556C10.914 34.556 10.776 34.649 10.725 34.813L10.71 34.813L10.71 34.575L10.389 34.575ZM12.043 36.029C12.459 36.029 12.725 35.734 12.725 35.295C12.725 34.852 12.459 34.557 12.043 34.557C11.628 34.557 11.363 34.852 11.363 35.295C11.363 35.734 11.628 36.029 12.043 36.029ZM12.043 35.76C11.813 35.76 11.7 35.554 11.7 35.294C11.7 35.031 11.813 34.826 12.043 34.826C12.275 34.826 12.389 35.031 12.389 35.294C12.389 35.554 12.275 35.76 12.043 35.76ZM13.767 36.025C14.104 36.025 14.356 35.758 14.356 35.29C14.356 34.816 14.097 34.557 13.768 34.557C13.514 34.557 13.41 34.71 13.36 34.811L13.346 34.811L13.346 34.101L13.015 34.101L13.015 36L13.338 36L13.338 35.774L13.36 35.774C13.411 35.878 13.522 36.025 13.767 36.025ZM13.677 35.753C13.461 35.753 13.34 35.567 13.34 35.289C13.34 35.011 13.458 34.83 13.677 34.83C13.902 34.83 14.015 35.024 14.015 35.289C14.015 35.556 13.899 35.753 13.677 35.753ZM15.262 36.029C15.582 36.029 15.819 35.856 15.88 35.572L15.57 35.507C15.536 35.661 15.428 35.76 15.264 35.76C15.034 35.76 14.919 35.558 14.919 35.294C14.919 35.027 15.034 34.826 15.264 34.826C15.425 34.826 15.531 34.922 15.566 35.069L15.876 35.004C15.815 34.727 15.579 34.557 15.262 34.557C14.846 34.557 14.581 34.852 14.581 35.295C14.581 35.734 14.846 36.029 15.262 36.029ZM16.404 36.022C16.519 36.022 16.609 35.932 16.609 35.818C16.609 35.704 16.519 35.615 16.404 35.615C16.289 35.615 16.2 35.704 16.2 35.818C16.2 35.932 16.289 36.022 16.404 36.022ZM17.615 36.029C17.935 36.029 18.172 35.856 18.233 35.572L17.923 35.507C17.889 35.661 17.781 35.76 17.617 35.76C17.387 35.76 17.272 35.558 17.272 35.294C17.272 35.027 17.387 34.826 17.617 34.826C17.778 34.826 17.884 34.922 17.92 35.069L18.229 35.004C18.168 34.727 17.932 34.557 17.615 34.557C17.199 34.557 16.934 34.852 16.934 35.295C16.934 35.734 17.199 36.029 17.615 36.029ZM19.136 36.029C19.551 36.029 19.818 35.734 19.818 35.295C19.818 34.852 19.551 34.557 19.136 34.557C18.72 34.557 18.455 34.852 18.455 35.295C18.455 35.734 18.72 36.029 19.136 36.029ZM19.136 35.76C18.905 35.76 18.793 35.554 18.793 35.294C18.793 35.031 18.905 34.826 19.136 34.826C19.368 34.826 19.481 35.031 19.481 35.294C19.481 35.554 19.368 35.76 19.136 35.76ZM20.107 36L20.438 36L20.438 35.127C20.438 34.937 20.558 34.835 20.703 34.835C20.844 34.835 20.944 34.929 20.944 35.075L20.944 36L21.268 36L21.268 35.105C21.268 34.946 21.366 34.835 21.527 34.835C21.663 34.835 21.773 34.914 21.773 35.09L21.773 36L22.106 36L22.106 35.039C22.106 34.723 21.909 34.552 21.653 34.552C21.453 34.552 21.275 34.656 21.198 34.862C21.137 34.659 21.016 34.552 20.832 34.552C20.663 34.552 20.502 34.644 20.428 34.846L20.418 34.575L20.107 34.575ZM22.697 36.022C22.812 36.022 22.902 35.932 22.902 35.818C22.902 35.704 22.812 35.615 22.697 35.615C22.582 35.615 22.493 35.704 22.493 35.818C22.493 35.932 22.582 36.022 22.697 36.022ZM23.688 36.029C23.909 36.029 24.044 35.926 24.107 35.804L24.12 35.804L24.12 36L24.437 36L24.437 35.048C24.437 34.668 24.123 34.557 23.856 34.557C23.57 34.557 23.336 34.678 23.252 34.929L23.559 34.992C23.593 34.897 23.691 34.812 23.857 34.812C24.019 34.812 24.106 34.894 24.106 35.033L24.106 35.039C24.106 35.137 24.001 35.141 23.754 35.168C23.478 35.197 23.211 35.279 23.211 35.6C23.211 35.88 23.416 36.029 23.688 36.029ZM23.773 35.783C23.633 35.783 23.532 35.72 23.532 35.596C23.532 35.466 23.644 35.411 23.793 35.391C23.879 35.379 24.064 35.356 24.108 35.321L24.108 35.489C24.108 35.647 23.977 35.783 23.773 35.783ZM24.789 36L25.12 36L25.12 35.161C25.12 34.98 25.257 34.853 25.441 34.853C25.5 34.853 25.57 34.862 25.598 34.869L25.598 34.565C25.566 34.56 25.514 34.556 25.477 34.556C25.314 34.556 25.176 34.649 25.125 34.813L25.11 34.813L25.11 34.575L24.789 34.575Z"],[[0,0,0,0],"M34.6 36.2L54.4 36.2C55.284 36.2 56 35.484 56 34.6L56 13.6C56 12.716 55.284 12 54.4 12L34.6 12C33.716 12 33 12.716 33 13.6L33 34.6C33 35.484 33.716 36.2 34.6 36.2Z"]],"cut":"M3 40L57 40C58.657 40 60 38.657 60 37L60 3C60 1.343 58.657 0 57 0L3 0C1.343 0 0 1.343 0 3L0 37C0 38.657 1.343 40 3 40Z","glifos":{"T":[1.211,"M0.074 -1.133L0.486 -1.133L0.486 0L0.726 0L0.726 -1.133L1.137 -1.133L1.137 -1.335L0.074 -1.335Z"],"a":[1.0534,"M0.403 0.021C0.559 0.021 0.654 -0.052 0.698 -0.138L0.707 -0.138L0.707 0L0.93 0L0.93 -0.669C0.93 -0.936 0.709 -1.014 0.521 -1.014C0.321 -1.014 0.156 -0.929 0.097 -0.752L0.313 -0.709C0.337 -0.775 0.406 -0.835 0.522 -0.835C0.636 -0.835 0.697 -0.777 0.697 -0.68L0.697 -0.675C0.697 -0.606 0.623 -0.604 0.45 -0.585C0.256 -0.564 0.068 -0.507 0.068 -0.281C0.068 -0.084 0.212 0.021 0.403 0.021ZM0.463 -0.152C0.365 -0.152 0.294 -0.197 0.294 -0.284C0.294 -0.375 0.373 -0.414 0.477 -0.428C0.537 -0.436 0.667 -0.452 0.699 -0.477L0.699 -0.359C0.699 -0.248 0.606 -0.152 0.463 -0.152Z"],"b":[1.1447,"M0.652 0.018C0.889 0.018 1.066 -0.17 1.066 -0.499C1.066 -0.832 0.884 -1.014 0.653 -1.014C0.475 -1.014 0.401 -0.906 0.366 -0.836L0.356 -0.836L0.356 -1.335L0.124 -1.335L0.124 0L0.351 0L0.351 -0.159L0.366 -0.159C0.402 -0.086 0.48 0.018 0.652 0.018ZM0.589 -0.174C0.437 -0.174 0.352 -0.305 0.352 -0.5C0.352 -0.695 0.435 -0.822 0.589 -0.822C0.747 -0.822 0.827 -0.686 0.827 -0.5C0.827 -0.312 0.745 -0.174 0.589 -0.174Z"],"l":[0.4801,"M0.356 -1.335L0.124 -1.335L0.124 0L0.356 0Z"],"e":[1.0847,"M0.566 0.021C0.789 0.021 0.945 -0.086 0.993 -0.248L0.779 -0.292C0.748 -0.207 0.671 -0.162 0.569 -0.162C0.419 -0.162 0.318 -0.257 0.312 -0.435L1.009 -0.435L1.009 -0.509C1.009 -0.86 0.795 -1.014 0.551 -1.014C0.264 -1.014 0.08 -0.803 0.08 -0.494C0.08 -0.181 0.264 0.021 0.566 0.021ZM0.313 -0.594C0.323 -0.727 0.409 -0.831 0.552 -0.831C0.691 -0.831 0.769 -0.737 0.782 -0.594Z"],"r":[0.7282,"M0.124 0L0.356 0L0.356 -0.589C0.356 -0.717 0.452 -0.806 0.582 -0.806C0.623 -0.806 0.673 -0.8 0.692 -0.795L0.692 -1.009C0.67 -1.012 0.633 -1.015 0.607 -1.015C0.493 -1.015 0.396 -0.949 0.36 -0.834L0.349 -0.834L0.349 -1.001L0.124 -1.001Z"],"o":[1.117,"M0.558 0.021C0.85 0.021 1.037 -0.187 1.037 -0.495C1.037 -0.807 0.85 -1.014 0.558 -1.014C0.266 -1.014 0.08 -0.807 0.08 -0.495C0.08 -0.187 0.266 0.021 0.558 0.021ZM0.558 -0.168C0.396 -0.168 0.317 -0.314 0.317 -0.496C0.317 -0.681 0.396 -0.825 0.558 -0.825C0.721 -0.825 0.801 -0.681 0.801 -0.496C0.801 -0.314 0.721 -0.168 0.558 -0.168Z"]," ":[0.4622,""],"2":[1.1429,"M0.12 0L1.033 0L1.033 -0.2L0.451 -0.2L0.451 -0.21L0.683 -0.446C0.944 -0.698 1.013 -0.818 1.013 -0.966C1.013 -1.189 0.832 -1.353 0.564 -1.353C0.3 -1.353 0.113 -1.188 0.113 -0.935L0.341 -0.935C0.341 -1.072 0.427 -1.157 0.562 -1.157C0.688 -1.157 0.783 -1.079 0.783 -0.954C0.783 -0.841 0.713 -0.76 0.583 -0.628L0.12 -0.172Z"],"3":[1.1671,"M0.583 0.018C0.868 0.018 1.075 -0.145 1.075 -0.37C1.075 -0.537 0.972 -0.657 0.786 -0.683L0.786 -0.694C0.93 -0.726 1.027 -0.833 1.027 -0.984C1.027 -1.186 0.854 -1.353 0.588 -1.353C0.329 -1.353 0.128 -1.198 0.124 -0.975L0.354 -0.975C0.357 -1.088 0.462 -1.157 0.586 -1.157C0.711 -1.157 0.794 -1.082 0.794 -0.969C0.794 -0.852 0.698 -0.774 0.559 -0.774L0.441 -0.774L0.441 -0.589L0.559 -0.589C0.728 -0.589 0.829 -0.504 0.829 -0.382C0.829 -0.263 0.726 -0.183 0.583 -0.183C0.448 -0.183 0.343 -0.253 0.337 -0.362L0.096 -0.362C0.102 -0.137 0.303 0.018 0.583 0.018Z"],"4":[1.2218,"M0.096 -0.248L0.731 -0.248L0.731 0L0.96 0L0.96 -0.248L1.132 -0.248L1.132 -0.445L0.96 -0.445L0.96 -1.335L0.663 -1.335L0.096 -0.439ZM0.735 -0.445L0.34 -0.445L0.34 -0.456L0.725 -1.062L0.735 -1.062Z"],"5":[1.1537,"M0.583 0.018C0.864 0.018 1.061 -0.174 1.061 -0.438C1.061 -0.694 0.882 -0.88 0.64 -0.88C0.533 -0.88 0.436 -0.838 0.386 -0.779L0.379 -0.779L0.417 -1.134L0.992 -1.134L0.992 -1.335L0.219 -1.335L0.15 -0.647L0.366 -0.612C0.411 -0.661 0.495 -0.694 0.577 -0.694C0.723 -0.694 0.829 -0.585 0.829 -0.433C0.829 -0.282 0.726 -0.176 0.583 -0.176C0.462 -0.176 0.364 -0.253 0.356 -0.362L0.125 -0.362C0.131 -0.142 0.322 0.018 0.583 0.018Z"],"6":[1.1734,"M0.601 0.018C0.889 0.018 1.081 -0.178 1.081 -0.441C1.081 -0.694 0.901 -0.876 0.667 -0.876C0.524 -0.876 0.399 -0.807 0.335 -0.691L0.325 -0.691C0.325 -0.975 0.429 -1.146 0.615 -1.146C0.731 -1.146 0.809 -1.078 0.834 -0.975L1.069 -0.975C1.04 -1.192 0.864 -1.353 0.615 -1.353C0.296 -1.353 0.092 -1.085 0.092 -0.629C0.092 -0.14 0.347 0.018 0.601 0.018ZM0.6 -0.176C0.458 -0.176 0.352 -0.295 0.352 -0.435C0.352 -0.574 0.461 -0.692 0.603 -0.692C0.745 -0.692 0.849 -0.58 0.849 -0.436C0.849 -0.29 0.742 -0.176 0.6 -0.176Z"],"7":[1.057,"M0.166 0L0.415 0L0.983 -1.129L0.983 -1.335L0.074 -1.335L0.074 -1.134L0.734 -1.134L0.734 -1.125Z"],"8":[1.1743,"M0.587 0.018C0.875 0.018 1.082 -0.141 1.082 -0.357C1.082 -0.524 0.958 -0.664 0.803 -0.691L0.803 -0.699C0.939 -0.729 1.033 -0.851 1.033 -0.995C1.033 -1.2 0.843 -1.353 0.587 -1.353C0.329 -1.353 0.141 -1.2 0.141 -0.995C0.141 -0.851 0.233 -0.729 0.371 -0.699L0.371 -0.691C0.212 -0.664 0.092 -0.524 0.092 -0.357C0.092 -0.141 0.296 0.018 0.587 0.018ZM0.587 -0.167C0.435 -0.167 0.338 -0.251 0.338 -0.374C0.338 -0.503 0.442 -0.594 0.587 -0.594C0.729 -0.594 0.835 -0.503 0.835 -0.374C0.835 -0.25 0.736 -0.167 0.587 -0.167ZM0.587 -0.775C0.462 -0.775 0.374 -0.855 0.374 -0.972C0.374 -1.087 0.46 -1.164 0.587 -1.164C0.712 -1.164 0.799 -1.087 0.799 -0.972C0.799 -0.855 0.709 -0.775 0.587 -0.775Z"],"9":[1.1734,"M0.56 0.019C0.879 0.019 1.081 -0.249 1.081 -0.707C1.081 -1.196 0.828 -1.352 0.575 -1.353C0.286 -1.357 0.092 -1.157 0.092 -0.894C0.092 -0.642 0.272 -0.46 0.507 -0.46C0.651 -0.46 0.776 -0.53 0.84 -0.644L0.849 -0.644C0.849 -0.359 0.744 -0.188 0.56 -0.188C0.442 -0.188 0.365 -0.258 0.341 -0.361L0.105 -0.361C0.133 -0.142 0.309 0.019 0.56 0.019ZM0.571 -0.643C0.429 -0.643 0.325 -0.755 0.325 -0.899C0.325 -1.044 0.433 -1.158 0.574 -1.158C0.717 -1.158 0.823 -1.039 0.823 -0.902C0.823 -0.762 0.713 -0.643 0.571 -0.643Z"],"A":[1.3346,"M0.045 0L0.306 0L0.416 -0.331L0.915 -0.331L1.028 0L1.291 0L0.814 -1.335L0.511 -1.335ZM0.479 -0.523L0.536 -0.693C0.572 -0.812 0.613 -0.962 0.66 -1.148C0.709 -0.964 0.752 -0.816 0.791 -0.693L0.849 -0.523Z"],"B":[1.2092,"M0.134 0L0.673 0C0.978 0 1.128 -0.156 1.128 -0.364C1.128 -0.565 0.984 -0.683 0.843 -0.691L0.843 -0.704C0.973 -0.734 1.076 -0.826 1.076 -0.988C1.076 -1.186 0.933 -1.335 0.645 -1.335L0.134 -1.335ZM0.374 -0.2L0.374 -0.593L0.643 -0.593C0.792 -0.593 0.885 -0.501 0.885 -0.382C0.885 -0.276 0.812 -0.2 0.635 -0.2ZM0.374 -0.766L0.374 -1.136L0.62 -1.136C0.763 -1.136 0.837 -1.061 0.837 -0.958C0.837 -0.839 0.741 -0.766 0.614 -0.766Z"],"C":[1.3516,"M0.703 0.018C1.018 0.018 1.23 -0.189 1.267 -0.444L1.025 -0.444C0.994 -0.287 0.865 -0.196 0.706 -0.196C0.489 -0.196 0.332 -0.36 0.332 -0.666C0.332 -0.969 0.488 -1.138 0.707 -1.138C0.866 -1.138 0.995 -1.048 1.025 -0.89L1.266 -0.89C1.224 -1.182 0.996 -1.353 0.703 -1.353C0.355 -1.353 0.092 -1.098 0.092 -0.666C0.092 -0.236 0.352 0.018 0.703 0.018Z"],"D":[1.3248,"M0.586 0C0.992 0 1.232 -0.252 1.232 -0.669C1.232 -1.084 0.992 -1.335 0.595 -1.335L0.134 -1.335L0.134 0ZM0.374 -0.207L0.374 -1.128L0.58 -1.128C0.854 -1.128 0.996 -0.975 0.996 -0.669C0.996 -0.361 0.854 -0.207 0.574 -0.207Z"],"E":[1.1107,"M0.134 0L1.005 0L1.005 -0.202L0.374 -0.202L0.374 -0.574L0.955 -0.574L0.955 -0.773L0.374 -0.773L0.374 -1.133L1.001 -1.133L1.001 -1.335L0.134 -1.335Z"],"F":[1.0785,"M0.134 0L0.374 0L0.374 -0.534L0.929 -0.534L0.929 -0.733L0.374 -0.733L0.374 -1.133L0.989 -1.133L0.989 -1.335L0.134 -1.335Z"],"G":[1.374,"M0.71 0.018C1.04 0.018 1.276 -0.194 1.276 -0.537L1.276 -0.698L0.736 -0.698L0.736 -0.51L1.044 -0.51C1.04 -0.318 0.912 -0.196 0.711 -0.196C0.486 -0.196 0.332 -0.365 0.332 -0.667C0.332 -0.97 0.49 -1.138 0.706 -1.138C0.868 -1.138 0.977 -1.051 1.02 -0.908L1.265 -0.908C1.224 -1.171 0.997 -1.353 0.703 -1.353C0.354 -1.353 0.092 -1.095 0.092 -0.666C0.092 -0.244 0.342 0.018 0.71 0.018Z"],"H":[1.3678,"M0.134 0L0.374 0L0.374 -0.581L0.994 -0.581L0.994 0L1.233 0L1.233 -1.335L0.994 -1.335L0.994 -0.783L0.374 -0.783L0.374 -1.335L0.134 -1.335Z"],"J":[1.0632,"M0.502 0.018C0.763 0.018 0.93 -0.13 0.93 -0.395L0.93 -1.335L0.692 -1.335L0.692 -0.392C0.692 -0.252 0.617 -0.179 0.502 -0.179C0.384 -0.179 0.309 -0.252 0.309 -0.392L0.309 -0.47L0.07 -0.47L0.07 -0.394C0.07 -0.13 0.237 0.018 0.502 0.018Z"],"K":[1.2898,"M0.134 0L0.374 0L0.374 -0.4L0.555 -0.598L0.96 0L1.242 0L0.721 -0.757L1.233 -1.335L0.936 -1.335L0.586 -0.935C0.498 -0.833 0.433 -0.749 0.37 -0.653L0.374 -0.939L0.374 -1.335L0.134 -1.335Z"],"M":[1.692,"M0.134 0L0.369 0L0.369 -0.674C0.369 -0.775 0.364 -0.959 0.36 -1.111C0.409 -0.939 0.463 -0.76 0.494 -0.674L0.744 0L0.948 0L1.194 -0.674C1.225 -0.763 1.282 -0.947 1.327 -1.118C1.325 -0.959 1.319 -0.773 1.319 -0.674L1.319 0L1.558 0L1.558 -1.335L1.197 -1.335L0.946 -0.646C0.92 -0.566 0.879 -0.401 0.847 -0.27C0.817 -0.403 0.775 -0.567 0.748 -0.646L0.494 -1.335L0.134 -1.335Z"],"N":[1.3929,"M0.134 0L0.378 0L0.378 -0.663C0.378 -0.737 0.37 -0.878 0.361 -1.043C0.451 -0.869 0.501 -0.774 0.571 -0.662L0.987 0L1.258 0L1.258 -1.335L1.016 -1.335L1.016 -0.634C1.016 -0.553 1.021 -0.417 1.03 -0.288C0.972 -0.422 0.914 -0.523 0.866 -0.599L0.405 -1.335L0.134 -1.335Z"],"P":[1.1833,"M0.134 0L0.374 0L0.374 -0.451L0.63 -0.451C0.938 -0.451 1.104 -0.637 1.104 -0.893C1.104 -1.147 0.941 -1.335 0.633 -1.335L0.134 -1.335ZM0.374 -0.649L0.374 -1.134L0.597 -1.134C0.779 -1.134 0.859 -1.035 0.859 -0.893C0.859 -0.751 0.779 -0.649 0.598 -0.649Z"],"Q":[1.4179,"M0.706 0.018C0.792 0.018 0.872 0.003 0.945 -0.027L1.057 0.116L1.286 0.116L1.101 -0.123C1.235 -0.239 1.318 -0.425 1.318 -0.666C1.318 -1.098 1.055 -1.353 0.706 -1.353C0.356 -1.353 0.092 -1.098 0.092 -0.666C0.092 -0.236 0.356 0.018 0.706 0.018ZM0.631 -0.445L0.809 -0.21C0.777 -0.202 0.742 -0.196 0.706 -0.196C0.487 -0.196 0.332 -0.363 0.332 -0.666C0.332 -0.972 0.487 -1.138 0.706 -1.138C0.923 -1.138 1.077 -0.973 1.077 -0.666C1.077 -0.503 1.033 -0.379 0.958 -0.3L0.846 -0.445Z"],"R":[1.1967,"M0.134 0L0.374 0L0.374 -0.49L0.623 -0.49L0.885 0L1.153 0L0.863 -0.53C1.021 -0.593 1.104 -0.726 1.104 -0.907C1.104 -1.162 0.941 -1.335 0.633 -1.335L0.134 -1.335ZM0.374 -0.688L0.374 -1.134L0.597 -1.134C0.778 -1.134 0.859 -1.05 0.859 -0.907C0.859 -0.766 0.778 -0.688 0.598 -0.688Z"],"S":[1.1931,"M0.603 0.021C0.922 0.021 1.108 -0.14 1.108 -0.374C1.108 -0.607 0.914 -0.71 0.716 -0.758L0.591 -0.79C0.483 -0.817 0.364 -0.862 0.364 -0.974C0.364 -1.075 0.455 -1.149 0.606 -1.149C0.75 -1.149 0.846 -1.083 0.858 -0.969L1.09 -0.969C1.084 -1.192 0.894 -1.353 0.609 -1.353C0.33 -1.353 0.122 -1.195 0.122 -0.959C0.122 -0.771 0.253 -0.658 0.477 -0.601L0.628 -0.562C0.772 -0.524 0.869 -0.48 0.869 -0.376C0.869 -0.262 0.759 -0.184 0.601 -0.184C0.451 -0.184 0.331 -0.252 0.321 -0.392L0.085 -0.392C0.096 -0.129 0.292 0.021 0.603 0.021Z"],"V":[1.3346,"M0.52 0L0.823 0L1.291 -1.335L1.029 -1.335L0.8 -0.641C0.762 -0.522 0.722 -0.376 0.674 -0.191C0.624 -0.374 0.581 -0.523 0.544 -0.641L0.307 -1.335L0.045 -1.335Z"],"W":[1.8712,"M0.405 0L0.679 0L0.873 -0.737C0.899 -0.837 0.916 -0.941 0.934 -1.051C0.954 -0.936 0.973 -0.83 0.997 -0.737L1.191 0L1.465 0L1.826 -1.335L1.568 -1.335L1.396 -0.624C1.368 -0.504 1.344 -0.368 1.321 -0.237C1.297 -0.368 1.272 -0.504 1.242 -0.624L1.062 -1.335L0.809 -1.335L0.628 -0.624C0.597 -0.503 0.573 -0.365 0.549 -0.233C0.527 -0.365 0.503 -0.503 0.476 -0.624L0.302 -1.335L0.045 -1.335Z"],"X":[1.3203,"M0.047 0L0.322 0L0.528 -0.299C0.595 -0.395 0.623 -0.447 0.66 -0.517C0.698 -0.445 0.726 -0.395 0.789 -0.299L0.992 0L1.273 0L0.8 -0.691L1.238 -1.335L0.967 -1.335L0.803 -1.091C0.734 -0.989 0.702 -0.923 0.663 -0.846C0.623 -0.923 0.592 -0.988 0.525 -1.091L0.363 -1.335L0.086 -1.335L0.527 -0.683Z"],"Y":[1.3087,"M0.537 0L0.777 0L0.777 -0.517L1.264 -1.335L0.986 -1.335L0.752 -0.914C0.717 -0.85 0.688 -0.793 0.658 -0.717C0.629 -0.791 0.599 -0.848 0.563 -0.914L0.324 -1.335L0.045 -1.335L0.537 -0.517Z"],"Z":[1.1967,"M0.107 0L1.094 0L1.094 -0.202L0.656 -0.202C0.566 -0.202 0.477 -0.202 0.387 -0.197C0.441 -0.262 0.494 -0.327 0.539 -0.392L1.089 -1.184L1.089 -1.335L0.104 -1.335L0.104 -1.133L0.55 -1.133C0.637 -1.133 0.724 -1.133 0.81 -1.138C0.76 -1.077 0.71 -1.016 0.667 -0.955L0.107 -0.149Z"]},"qr":[35.3,14.0,18.4],"cod":[44.5,35]};
var PT=72/25.4, NEGRO=[0,0,0,1];
function url(cod){ return 'https://app.electrobc.com.ar/t/'+cod; }
// Todas las formas del sticker en mm, con el origen arriba a la izquierda del corte
function formas(cod){
  var q=qrcode(0,'M'); q.addData(url(cod)); q.make(); var n=q.getModuleCount(), u=T.qr[2]/n, d='';
  for(var r=0;r<n;r++) for(var c=0;c<n;c++){ if(!q.isDark(r,c)) continue; var e=c; while(e<n&&q.isDark(r,e)) e++;
    var x=T.qr[0]+c*u, y=T.qr[1]+r*u, x2=T.qr[0]+e*u, y2=y+u*1.01;
    d+='M'+N(x)+' '+N(y)+'L'+N(x2)+' '+N(y)+'L'+N(x2)+' '+N(y2)+'L'+N(x)+' '+N(y2)+'Z'; c=e; }
  var tx='Tablero '+cod, w=0, i; for(i=0;i<tx.length;i++) w+=T.glifos[tx[i]][0];
  var px=T.cod[0]-w/2, t=''; for(i=0;i<tx.length;i++){ t+=mover(T.glifos[tx[i]][1],px,T.cod[1]); px+=T.glifos[tx[i]][0]; }
  return T.items.concat([[NEGRO,d],[NEGRO,t]]);
}
function N(v){ return String(Math.round(v*1000)/1000); }
function cada(d,fn){ return d.replace(/([MLCZ])([^MLCZ]*)/g,function(_,o,a){ var v=a.trim()?a.trim().split(/\s+/).map(Number):[]; return fn(o,v); }); }
function mover(d,dx,dy){ return cada(d,function(o,v){ return o+v.map(function(n,i){ return N(n+(i%2?dy:dx)); }).join(' '); }); }
function rgb(c){ // colores de pantalla de la marca
  if(c[1]>.5) return '#EC6C0C'; return c[3]>.5?'#121211':'#FFFFFF'; }
function svg(cod){
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+T.w+' '+T.h+'" role="img" aria-label="Sticker del tablero '+cod+'"><g>'+formas(cod).map(function(f){ return '<path fill="'+rgb(f[0])+'" d="'+f[1]+'"/>'; }).join('')+'</g></svg>';
}
function ops(d){ var H=T.h+T.b;
  return cada(d,function(o,v){ if(o==='Z') return 'h\n'; return v.map(function(n,i){ return ((i%2?H-n:n+T.b)*PT).toFixed(3); }).join(' ')+({M:' m\n',L:' l\n',C:' c\n'})[o]; }); }
// PDF vectorial: CMYK, textos en curvas, 3 mm de sangrado, una página por contenido
function pdf(paginas, recursos, titulo){
  var o=[], kids=paginas.map(function(_,i){ return (4+i*2)+' 0 R'; }).join(' '), W=((T.w+2*T.b)*PT).toFixed(3), H=((T.h+2*T.b)*PT).toFixed(3), b=(T.b*PT).toFixed(3);
  o.push('<</Type/Catalog/Pages 2 0 R>>','<</Type/Pages/Count '+paginas.length+'/Kids['+kids+']>>','<</Title('+titulo+')/Creator(Electro BC)>>');
  paginas.forEach(function(s,i){
    o.push('<</Type/Page/Parent 2 0 R/MediaBox[0 0 '+W+' '+H+']/BleedBox[0 0 '+W+' '+H+']/TrimBox['+b+' '+b+' '+((T.w+T.b)*PT).toFixed(3)+' '+((T.h+T.b)*PT).toFixed(3)+']/Resources<<'+recursos+'>>/Contents '+(5+i*2)+' 0 R>>');
    o.push('<</Length '+s.length+'>>\nstream\n'+s+'\nendstream'); });
  var out='%PDF-1.4\n', pos=[]; o.forEach(function(x,i){ pos.push(out.length); out+=(i+1)+' 0 obj\n'+x+'\nendobj\n'; });
  var xr=out.length; out+='xref\n0 '+(o.length+1)+'\n0000000000 65535 f \n'+pos.map(function(p){ return ('0000000000'+p).slice(-10)+' 00000 n \n'; }).join('')+'trailer\n<</Size '+(o.length+1)+'/Root 1 0 R/Info 3 0 R>>\nstartxref\n'+xr+'\n%%EOF\n';
  return new Blob([out],{type:'application/pdf'});
}
function pdfStickers(cods){ return pdf(cods.map(function(cod){ return formas(cod).map(function(f){ return f[0].join(' ')+' k\n'+ops(f[1])+'f\n'; }).join(''); }),'','Stickers de tableros Electro BC 60x40 mm'); }
function pdfCorte(){ return pdf(['/CutContour CS 1 SCN .25 w\n'+ops(T.cut)+'S\n'],'/ColorSpace<</CutContour[/Separation/CutContour/DeviceCMYK<</FunctionType 2/Domain[0 1]/C0[0 0 0 0]/C1[0 1 0 0]/N 1>>]>>','Linea de corte 60x40 mm'); }
function codigo(){ var A='23456789ABCDEFGHJKMNPQRSTVWXYZ', s=''; while(s.length<6){ var r=crypto.getRandomValues(new Uint8Array(1))[0]; if(r<240) s+=A[r%30]; } return s; }
window.EbcSticker={url:url,svg:svg,pdfStickers:pdfStickers,pdfCorte:pdfCorte,codigo:codigo};
})();
