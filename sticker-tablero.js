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

var T={"w":60,"h":40,"b":3,"items":[[[0.4,0.3,0.3,1],"M-3 43L63 43L63 -3L-3 -3Z"],[[0,0.68,1,0],"M9.935 4.806L9.477 7.497L10.903 7.413L10.074 9.826L11.506 9.874L11.155 10.494L9.852 11.039L9.887 10.923L8.365 11.068L9.229 8.594L7.777 8.69Z"],[[0,0.68,1,0],"M10.326 11.906L8.61 14.881L9.497 12.206Z"],[[0,0,0,0],"M10.577 11.584C7.771 12.668 5.216 12.823 4.871 11.929C4.629 11.303 5.535 10.326 7.068 9.426C5.958 10.139 5.326 10.877 5.513 11.368C5.81 12.132 7.997 12 10.397 11.071C12.797 10.145 14.503 8.771 14.206 8.006C14.026 7.535 13.123 7.403 11.894 7.594C13.548 7.271 14.797 7.397 15.029 8.003C15.377 8.897 13.381 10.5 10.577 11.584Z"],[[0,0,0,0],"M4.708 20.4L6.558 20.4L6.558 19.884L5.34 19.884L5.34 19.304L6.463 19.304L6.463 18.798L5.34 18.798L5.34 18.247L6.56 18.247L6.56 17.731L4.708 17.731ZM6.945 20.4L8.694 20.4L8.694 19.884L7.578 19.884L7.578 17.731L6.945 17.731ZM9.02 20.4L10.87 20.4L10.87 19.884L9.652 19.884L9.652 19.304L10.775 19.304L10.775 18.798L9.652 18.798L9.652 18.247L10.872 18.247L10.872 17.731L9.02 17.731ZM12.459 20.436C13.185 20.436 13.592 19.934 13.64 19.458L13 19.458C12.956 19.717 12.759 19.88 12.472 19.88C12.089 19.88 11.843 19.603 11.843 19.067C11.843 18.549 12.083 18.25 12.476 18.25C12.762 18.25 12.957 18.413 12.999 18.673L13.638 18.673C13.565 18.051 13.094 17.695 12.459 17.695C11.748 17.695 11.196 18.186 11.196 19.067C11.196 19.943 11.737 20.436 12.459 20.436ZM13.896 18.247L14.704 18.247L14.704 20.4L15.335 20.4L15.335 18.247L16.143 18.247L16.143 17.731L13.896 17.731ZM16.469 20.4L17.101 20.4L17.101 19.481L17.445 19.481L17.934 20.4L18.627 20.4L18.07 19.381C18.366 19.248 18.534 18.987 18.534 18.618C18.534 18.073 18.163 17.731 17.561 17.731L16.469 17.731ZM17.101 18.981L17.101 18.243L17.427 18.243C17.724 18.243 17.879 18.368 17.879 18.618C17.879 18.867 17.724 18.981 17.429 18.981ZM20.109 20.436C20.824 20.436 21.377 19.947 21.377 19.067C21.377 18.186 20.824 17.695 20.109 17.695C19.391 17.695 18.837 18.186 18.837 19.067C18.837 19.943 19.391 20.436 20.109 20.436ZM20.109 19.88C19.72 19.88 19.484 19.594 19.484 19.067C19.484 18.539 19.72 18.25 20.109 18.25C20.496 18.25 20.732 18.537 20.732 19.067C20.732 19.594 20.496 19.88 20.109 19.88ZM22.536 20.4L23.726 20.4C24.317 20.4 24.652 20.085 24.652 19.655C24.652 19.268 24.373 19.026 24.052 19.013L24.052 18.985C24.342 18.926 24.548 18.714 24.548 18.408C24.548 18.005 24.24 17.731 23.643 17.731L22.536 17.731ZM23.169 19.889L23.169 19.241L23.59 19.241C23.839 19.241 23.993 19.375 23.993 19.583C23.993 19.773 23.86 19.889 23.577 19.889ZM23.169 18.831L23.169 18.236L23.547 18.236C23.765 18.236 23.903 18.349 23.903 18.528C23.903 18.72 23.749 18.831 23.536 18.831ZM26.177 20.436C26.902 20.436 27.309 19.934 27.357 19.458L26.718 19.458C26.673 19.717 26.476 19.88 26.189 19.88C25.806 19.88 25.56 19.603 25.56 19.067C25.56 18.549 25.8 18.25 26.193 18.25C26.479 18.25 26.675 18.413 26.716 18.673L27.355 18.673C27.282 18.051 26.811 17.695 26.177 17.695C25.465 17.695 24.914 18.186 24.914 19.067C24.914 19.943 25.455 20.436 26.177 20.436Z"],[[0,0,0,0],"M4.886 21.937L4.662 21.937L4.662 23.4L4.886 23.4ZM5.409 22.75C5.409 22.576 5.517 22.477 5.664 22.477C5.808 22.477 5.896 22.571 5.896 22.729L5.896 23.4L6.112 23.4L6.112 22.703C6.112 22.432 5.963 22.289 5.739 22.289C5.584 22.289 5.469 22.358 5.4 22.513L5.399 22.302L5.193 22.302L5.193 23.4L5.409 23.4ZM6.862 23.834C7.143 23.834 7.358 23.704 7.358 23.416L7.358 22.302L7.147 22.302L7.147 22.481L7.131 22.481C7.093 22.412 7.016 22.289 6.813 22.289C6.549 22.289 6.352 22.497 6.352 22.847C6.352 23.198 6.552 23.383 6.81 23.383C7.011 23.383 7.086 23.272 7.124 23.201L7.143 23.201L7.143 23.415C7.143 23.584 7.028 23.66 6.861 23.66C6.685 23.66 6.616 23.573 6.577 23.51L6.396 23.595C6.458 23.728 6.608 23.834 6.862 23.834ZM6.86 23.204C6.672 23.204 6.573 23.058 6.573 22.844C6.573 22.635 6.669 22.472 6.86 22.472C7.046 22.472 7.144 22.624 7.144 22.844C7.144 23.069 7.043 23.204 6.86 23.204ZM8.122 23.423C8.357 23.423 8.525 23.308 8.577 23.137L8.373 23.089C8.335 23.191 8.245 23.244 8.124 23.244C7.944 23.244 7.823 23.129 7.815 22.917L8.593 22.917L8.593 22.84C8.593 22.445 8.354 22.289 8.103 22.289C7.796 22.289 7.598 22.521 7.598 22.859C7.598 23.2 7.798 23.423 8.122 23.423ZM7.816 22.756C7.827 22.598 7.932 22.467 8.104 22.467C8.27 22.467 8.364 22.583 8.379 22.756ZM9.046 22.75C9.046 22.576 9.154 22.477 9.301 22.477C9.445 22.477 9.533 22.571 9.533 22.729L9.533 23.4L9.749 23.4L9.749 22.703C9.749 22.432 9.6 22.289 9.376 22.289C9.221 22.289 9.106 22.358 9.037 22.513L9.036 22.302L8.83 22.302L8.83 23.4L9.046 23.4ZM10.04 23.4L10.256 23.4L10.256 22.302L10.04 22.302ZM10.149 22.134C10.223 22.134 10.285 22.077 10.285 22.007C10.285 21.935 10.223 21.878 10.149 21.878C10.074 21.878 10.012 21.935 10.012 22.007C10.012 22.077 10.074 22.134 10.149 22.134ZM11.019 23.423C11.254 23.423 11.422 23.308 11.474 23.137L11.271 23.089C11.233 23.191 11.142 23.244 11.021 23.244C10.842 23.244 10.72 23.129 10.712 22.917L11.491 22.917L11.491 22.84C11.491 22.445 11.251 22.289 11.001 22.289C10.694 22.289 10.495 22.521 10.495 22.859C10.495 23.2 10.695 23.423 11.019 23.423ZM10.713 22.756C10.725 22.598 10.829 22.467 11.002 22.467C11.168 22.467 11.261 22.583 11.277 22.756ZM11.727 23.4L11.943 23.4L11.943 22.733C11.943 22.589 12.053 22.487 12.205 22.487C12.25 22.487 12.302 22.495 12.318 22.499L12.318 22.292C12.295 22.29 12.254 22.287 12.226 22.287C12.098 22.287 11.989 22.359 11.948 22.479L11.937 22.479L11.937 22.302L11.727 22.302ZM12.505 23.4L12.721 23.4L12.721 22.302L12.505 22.302ZM12.527 22.16L12.692 22.16L12.886 21.866L12.663 21.866ZM13.319 23.425C13.497 23.425 13.601 23.335 13.643 23.25L13.654 23.25L13.654 23.4L13.863 23.4L13.863 22.671C13.863 22.354 13.611 22.289 13.434 22.289C13.238 22.289 13.054 22.365 12.979 22.561L13.183 22.615C13.213 22.54 13.293 22.464 13.437 22.464C13.574 22.464 13.647 22.535 13.647 22.657L13.647 22.663C13.647 22.74 13.563 22.739 13.37 22.762C13.163 22.785 12.948 22.84 12.948 23.09C12.948 23.306 13.11 23.425 13.319 23.425ZM13.367 23.251C13.246 23.251 13.16 23.197 13.16 23.093C13.16 22.98 13.26 22.939 13.382 22.922C13.449 22.913 13.616 22.895 13.648 22.864L13.648 23.004C13.648 23.133 13.543 23.251 13.367 23.251ZM14.675 23.795C14.701 23.806 14.758 23.818 14.826 23.818C15.003 23.818 15.112 23.728 15.179 23.552L15.656 22.302L15.424 22.302L15.203 22.926C15.169 23.021 15.144 23.116 15.12 23.211C15.096 23.116 15.074 23.022 15.04 22.926L14.823 22.302L14.59 22.302L15.007 23.405L14.983 23.485C14.943 23.627 14.864 23.654 14.753 23.625L14.728 23.619ZM16.856 23.423C17.09 23.423 17.258 23.308 17.31 23.137L17.107 23.089C17.069 23.191 16.978 23.244 16.858 23.244C16.678 23.244 16.556 23.129 16.548 22.917L17.327 22.917L17.327 22.84C17.327 22.445 17.087 22.289 16.837 22.289C16.53 22.289 16.331 22.521 16.331 22.859C16.331 23.2 16.532 23.423 16.856 23.423ZM16.549 22.756C16.561 22.598 16.665 22.467 16.838 22.467C17.004 22.467 17.097 22.583 17.113 22.756ZM17.78 21.937L17.564 21.937L17.564 23.4L17.78 23.4ZM18.543 23.423C18.778 23.423 18.946 23.308 18.998 23.137L18.795 23.089C18.756 23.191 18.666 23.244 18.545 23.244C18.366 23.244 18.244 23.129 18.236 22.917L19.015 22.917L19.015 22.84C19.015 22.445 18.775 22.289 18.525 22.289C18.217 22.289 18.019 22.521 18.019 22.859C18.019 23.2 18.219 23.423 18.543 23.423ZM18.237 22.756C18.249 22.598 18.353 22.467 18.526 22.467C18.692 22.467 18.785 22.583 18.801 22.756ZM19.713 23.423C19.944 23.423 20.122 23.298 20.175 23.091L19.971 23.042C19.942 23.16 19.85 23.24 19.714 23.24C19.515 23.24 19.42 23.066 19.42 22.857C19.42 22.645 19.515 22.471 19.714 22.471C19.848 22.471 19.938 22.549 19.967 22.662L20.172 22.613C20.118 22.409 19.941 22.289 19.713 22.289C19.404 22.289 19.2 22.515 19.2 22.857C19.2 23.196 19.404 23.423 19.713 23.423ZM20.881 22.302L20.662 22.302L20.662 22.041L20.446 22.041L20.446 22.302L20.286 22.302L20.286 22.478L20.446 22.478L20.446 23.121C20.446 23.308 20.561 23.415 20.76 23.415C20.811 23.415 20.866 23.408 20.912 23.392L20.873 23.219C20.847 23.225 20.805 23.231 20.782 23.231C20.697 23.231 20.662 23.192 20.662 23.103L20.662 22.478L20.881 22.478ZM21.096 23.4L21.312 23.4L21.312 22.733C21.312 22.589 21.422 22.487 21.573 22.487C21.619 22.487 21.671 22.495 21.686 22.499L21.686 22.292C21.664 22.29 21.623 22.287 21.595 22.287C21.466 22.287 21.357 22.359 21.317 22.479L21.305 22.479L21.305 22.302L21.096 22.302ZM21.874 23.4L22.09 23.4L22.09 22.302L21.874 22.302ZM21.983 22.134C22.057 22.134 22.119 22.077 22.119 22.007C22.119 21.935 22.057 21.878 21.983 21.878C21.908 21.878 21.846 21.935 21.846 22.007C21.846 22.077 21.908 22.134 21.983 22.134ZM22.842 23.423C23.073 23.423 23.251 23.298 23.304 23.091L23.1 23.042C23.071 23.16 22.979 23.24 22.843 23.24C22.645 23.24 22.549 23.066 22.549 22.857C22.549 22.645 22.645 22.471 22.843 22.471C22.977 22.471 23.067 22.549 23.096 22.662L23.301 22.613C23.247 22.409 23.07 22.289 22.842 22.289C22.533 22.289 22.329 22.515 22.329 22.857C22.329 23.196 22.533 23.423 22.842 23.423ZM23.541 23.4L23.757 23.4L23.757 22.302L23.541 22.302ZM23.65 22.134C23.725 22.134 23.787 22.077 23.787 22.007C23.787 21.935 23.725 21.878 23.65 21.878C23.575 21.878 23.514 21.935 23.514 22.007C23.514 22.077 23.575 22.134 23.65 22.134ZM24.456 23.422C24.654 23.422 24.734 23.298 24.772 23.228L24.79 23.228L24.79 23.4L25 23.4L25 21.937L24.784 21.937L24.784 22.481L24.772 22.481C24.735 22.413 24.66 22.289 24.456 22.289C24.192 22.289 23.997 22.497 23.997 22.854C23.997 23.209 24.189 23.422 24.456 23.422ZM24.503 23.238C24.316 23.238 24.218 23.07 24.218 22.852C24.218 22.636 24.313 22.472 24.503 22.472C24.689 22.472 24.788 22.624 24.788 22.852C24.788 23.081 24.687 23.238 24.503 23.238ZM25.598 23.425C25.776 23.425 25.88 23.335 25.922 23.25L25.933 23.25L25.933 23.4L26.142 23.4L26.142 22.671C26.142 22.354 25.89 22.289 25.713 22.289C25.518 22.289 25.333 22.365 25.258 22.561L25.462 22.615C25.492 22.54 25.573 22.464 25.716 22.464C25.853 22.464 25.926 22.535 25.926 22.657L25.926 22.663C25.926 22.74 25.843 22.739 25.649 22.762C25.442 22.785 25.227 22.84 25.227 23.09C25.227 23.306 25.389 23.425 25.598 23.425ZM25.646 23.251C25.525 23.251 25.439 23.197 25.439 23.093C25.439 22.98 25.539 22.939 25.661 22.922C25.728 22.913 25.895 22.895 25.927 22.864L25.927 23.004C25.927 23.133 25.822 23.251 25.646 23.251ZM26.841 23.422C27.039 23.422 27.119 23.298 27.157 23.228L27.175 23.228L27.175 23.4L27.385 23.4L27.385 21.937L27.169 21.937L27.169 22.481L27.157 22.481C27.12 22.413 27.045 22.289 26.841 22.289C26.577 22.289 26.382 22.497 26.382 22.854C26.382 23.209 26.574 23.422 26.841 23.422ZM26.888 23.238C26.701 23.238 26.602 23.07 26.602 22.852C26.602 22.636 26.698 22.472 26.888 22.472C27.074 22.472 27.173 22.624 27.173 22.852C27.173 23.081 27.072 23.238 26.888 23.238Z"],[[0,0.68,1,0],"M4.665 32.4L5.737 32.4L5.737 32.152L4.96 32.152L4.96 31.693L5.675 31.693L5.675 31.449L4.96 31.449L4.96 31.005L5.733 31.005L5.733 30.757L4.665 30.757ZM6.485 32.425C6.796 32.425 7.015 32.264 7.015 32.031C7.015 31.858 6.903 31.747 6.67 31.698L6.46 31.654C6.334 31.626 6.285 31.581 6.285 31.509C6.285 31.425 6.377 31.366 6.499 31.366C6.631 31.366 6.702 31.434 6.73 31.52L6.986 31.47C6.936 31.279 6.774 31.152 6.495 31.152C6.2 31.152 5.998 31.299 5.998 31.527C5.998 31.708 6.112 31.821 6.344 31.872L6.555 31.917C6.667 31.941 6.721 31.987 6.721 32.058C6.721 32.142 6.632 32.206 6.491 32.206C6.351 32.206 6.265 32.148 6.232 32.025L5.964 32.076C6.007 32.3 6.202 32.425 6.485 32.425ZM7.794 32.425C8.071 32.425 8.276 32.275 8.329 32.03L8.061 31.973C8.031 32.107 7.937 32.193 7.796 32.193C7.597 32.193 7.498 32.017 7.498 31.789C7.498 31.559 7.597 31.385 7.796 31.385C7.935 31.385 8.027 31.467 8.058 31.595L8.325 31.539C8.273 31.299 8.069 31.152 7.794 31.152C7.435 31.152 7.205 31.407 7.205 31.79C7.205 32.17 7.435 32.425 7.794 32.425ZM8.919 32.425C9.11 32.425 9.227 32.336 9.281 32.23L9.292 32.23L9.292 32.4L9.567 32.4L9.567 31.576C9.567 31.248 9.296 31.152 9.064 31.152C8.817 31.152 8.614 31.257 8.542 31.474L8.807 31.528C8.837 31.446 8.922 31.373 9.065 31.373C9.205 31.373 9.28 31.443 9.28 31.563L9.28 31.569C9.28 31.654 9.19 31.657 8.976 31.68C8.738 31.705 8.506 31.776 8.506 32.054C8.506 32.296 8.684 32.425 8.919 32.425ZM8.992 32.213C8.871 32.213 8.784 32.157 8.784 32.051C8.784 31.938 8.881 31.891 9.01 31.873C9.084 31.863 9.244 31.843 9.282 31.812L9.282 31.958C9.282 32.095 9.169 32.213 8.992 32.213ZM10.158 31.678C10.158 31.499 10.268 31.396 10.421 31.396C10.571 31.396 10.661 31.495 10.661 31.66L10.661 32.4L10.948 32.4L10.948 31.616C10.948 31.32 10.781 31.152 10.527 31.152C10.346 31.152 10.218 31.24 10.146 31.413L10.142 31.167L9.871 31.167L9.871 32.4L10.158 32.4ZM11.797 32.425C12.071 32.425 12.263 32.294 12.323 32.095L12.059 32.041C12.021 32.145 11.926 32.2 11.8 32.2C11.616 32.2 11.492 32.084 11.484 31.864L12.342 31.864L12.342 31.774C12.342 31.342 12.079 31.152 11.778 31.152C11.425 31.152 11.198 31.412 11.198 31.791C11.198 32.177 11.425 32.425 11.797 32.425ZM11.485 31.669C11.498 31.505 11.604 31.377 11.779 31.377C11.95 31.377 12.046 31.493 12.063 31.669ZM12.931 32.425C13.123 32.425 13.24 32.336 13.294 32.23L13.305 32.23L13.305 32.4L13.58 32.4L13.58 31.576C13.58 31.248 13.308 31.152 13.077 31.152C12.83 31.152 12.627 31.257 12.554 31.474L12.82 31.528C12.85 31.446 12.935 31.373 13.078 31.373C13.218 31.373 13.293 31.443 13.293 31.563L13.293 31.569C13.293 31.654 13.203 31.657 12.989 31.68C12.751 31.705 12.519 31.776 12.519 32.054C12.519 32.296 12.697 32.425 12.931 32.425ZM13.005 32.213C12.884 32.213 12.797 32.157 12.797 32.051C12.797 31.938 12.894 31.891 13.023 31.873C13.097 31.863 13.257 31.843 13.295 31.812L13.295 31.958C13.295 32.095 13.182 32.213 13.005 32.213ZM12.964 31.01L13.173 31.01L13.397 30.672L13.118 30.672ZM14.453 32.861L14.739 32.861L14.739 32.205L14.752 32.205C14.796 32.294 14.892 32.422 15.103 32.422C15.395 32.422 15.612 32.191 15.612 31.786C15.612 31.376 15.389 31.152 15.104 31.152C14.885 31.152 14.794 31.284 14.752 31.371L14.733 31.371L14.733 31.167L14.453 31.167ZM15.026 32.186C14.839 32.186 14.734 32.025 14.734 31.785C14.734 31.545 14.836 31.388 15.026 31.388C15.22 31.388 15.318 31.556 15.318 31.785C15.318 32.016 15.218 32.186 15.026 32.186ZM16.206 32.425C16.397 32.425 16.514 32.336 16.568 32.23L16.579 32.23L16.579 32.4L16.854 32.4L16.854 31.576C16.854 31.248 16.583 31.152 16.351 31.152C16.104 31.152 15.901 31.257 15.829 31.474L16.094 31.528C16.124 31.446 16.209 31.373 16.352 31.373C16.492 31.373 16.567 31.443 16.567 31.563L16.567 31.569C16.567 31.654 16.477 31.657 16.263 31.68C16.025 31.705 15.793 31.776 15.793 32.054C15.793 32.296 15.971 32.425 16.206 32.425ZM16.279 32.213C16.158 32.213 16.071 32.157 16.071 32.051C16.071 31.938 16.168 31.891 16.297 31.873C16.371 31.863 16.531 31.843 16.569 31.812L16.569 31.958C16.569 32.095 16.456 32.213 16.279 32.213ZM17.158 32.4L17.445 32.4L17.445 31.675C17.445 31.518 17.563 31.408 17.723 31.408C17.773 31.408 17.834 31.416 17.858 31.422L17.858 31.159C17.831 31.154 17.785 31.151 17.753 31.151C17.612 31.151 17.493 31.231 17.449 31.374L17.436 31.374L17.436 31.167L17.158 31.167ZM18.398 32.425C18.59 32.425 18.707 32.336 18.761 32.23L18.772 32.23L18.772 32.4L19.047 32.4L19.047 31.576C19.047 31.248 18.775 31.152 18.544 31.152C18.297 31.152 18.094 31.257 18.021 31.474L18.287 31.528C18.317 31.446 18.402 31.373 18.545 31.373C18.685 31.373 18.76 31.443 18.76 31.563L18.76 31.569C18.76 31.654 18.67 31.657 18.456 31.68C18.218 31.705 17.986 31.776 17.986 32.054C17.986 32.296 18.164 32.425 18.398 32.425ZM18.472 32.213C18.351 32.213 18.264 32.157 18.264 32.051C18.264 31.938 18.361 31.891 18.49 31.873C18.564 31.863 18.724 31.843 18.762 31.812L18.762 31.958C18.762 32.095 18.649 32.213 18.472 32.213ZM20.269 32.4L20.59 32.4L21.051 31.167L20.747 31.167L20.523 31.838C20.486 31.947 20.46 32.057 20.433 32.168C20.406 32.056 20.378 31.947 20.342 31.838L20.117 31.167L19.811 31.167ZM21.789 32.425C22.064 32.425 22.256 32.294 22.315 32.095L22.052 32.041C22.013 32.145 21.918 32.2 21.793 32.2C21.609 32.2 21.484 32.084 21.476 31.864L22.334 31.864L22.334 31.774C22.334 31.342 22.072 31.152 21.771 31.152C21.418 31.152 21.191 31.412 21.191 31.791C21.191 32.177 21.418 32.425 21.789 32.425ZM21.477 31.669C21.491 31.505 21.596 31.377 21.772 31.377C21.943 31.377 22.039 31.493 22.055 31.669ZM22.58 32.4L22.866 32.4L22.866 31.675C22.866 31.518 22.984 31.408 23.144 31.408C23.195 31.408 23.256 31.416 23.28 31.422L23.28 31.159C23.252 31.154 23.207 31.151 23.175 31.151C23.034 31.151 22.915 31.231 22.871 31.374L22.858 31.374L22.858 31.167L22.58 31.167Z"],[[0,0.68,1,0],"M4.939 33.457L4.652 33.457L4.652 35.1L4.939 35.1ZM5.587 35.125C5.779 35.125 5.896 35.036 5.95 34.93L5.961 34.93L5.961 35.1L6.235 35.1L6.235 34.276C6.235 33.948 5.964 33.852 5.733 33.852C5.486 33.852 5.283 33.957 5.21 34.174L5.476 34.228C5.505 34.146 5.59 34.073 5.734 34.073C5.874 34.073 5.949 34.143 5.949 34.263L5.949 34.269C5.949 34.354 5.858 34.357 5.644 34.38C5.406 34.405 5.175 34.476 5.175 34.754C5.175 34.996 5.352 35.125 5.587 35.125ZM5.661 34.913C5.54 34.913 5.453 34.857 5.453 34.751C5.453 34.638 5.55 34.591 5.678 34.573C5.752 34.563 5.912 34.543 5.951 34.512L5.951 34.658C5.951 34.795 5.837 34.913 5.661 34.913ZM7.563 35.122C7.775 35.122 7.87 34.994 7.915 34.905L7.933 34.905L7.933 35.1L8.214 35.1L8.214 33.457L7.927 33.457L7.927 34.071L7.915 34.071C7.871 33.984 7.781 33.852 7.561 33.852C7.277 33.852 7.054 34.076 7.054 34.486C7.054 34.891 7.27 35.122 7.563 35.122ZM7.641 34.886C7.449 34.886 7.348 34.716 7.348 34.485C7.348 34.256 7.447 34.088 7.641 34.088C7.829 34.088 7.933 34.245 7.933 34.485C7.933 34.725 7.827 34.886 7.641 34.886ZM9.052 35.125C9.411 35.125 9.642 34.87 9.642 34.49C9.642 34.107 9.411 33.852 9.052 33.852C8.693 33.852 8.463 34.107 8.463 34.49C8.463 34.87 8.693 35.125 9.052 35.125ZM9.052 34.893C8.852 34.893 8.755 34.714 8.755 34.489C8.755 34.262 8.852 34.085 9.052 34.085C9.253 34.085 9.351 34.262 9.351 34.489C9.351 34.714 9.253 34.893 9.052 34.893ZM10.427 35.125C10.703 35.125 10.908 34.975 10.961 34.73L10.693 34.673C10.664 34.807 10.57 34.893 10.429 34.893C10.229 34.893 10.13 34.717 10.13 34.489C10.13 34.259 10.229 34.085 10.429 34.085C10.568 34.085 10.659 34.167 10.69 34.295L10.958 34.239C10.905 33.999 10.701 33.852 10.427 33.852C10.067 33.852 9.838 34.107 9.838 34.49C9.838 34.87 10.067 35.125 10.427 35.125ZM11.629 35.115C11.808 35.115 11.937 35.029 12.011 34.853L12.013 35.1L12.285 35.1L12.285 33.867L11.998 33.867L11.998 34.59C11.998 34.768 11.887 34.872 11.735 34.872C11.585 34.872 11.494 34.773 11.494 34.607L11.494 33.867L11.207 33.867L11.207 34.651C11.207 34.948 11.376 35.115 11.629 35.115ZM12.59 35.1L12.876 35.1L12.876 34.345C12.876 34.181 12.98 34.092 13.106 34.092C13.227 34.092 13.314 34.174 13.314 34.3L13.314 35.1L13.594 35.1L13.594 34.326C13.594 34.188 13.679 34.092 13.818 34.092C13.936 34.092 14.031 34.161 14.031 34.313L14.031 35.1L14.318 35.1L14.318 34.269C14.318 33.995 14.148 33.848 13.927 33.848C13.754 33.848 13.599 33.938 13.533 34.116C13.48 33.94 13.376 33.848 13.217 33.848C13.07 33.848 12.931 33.927 12.867 34.102L12.859 33.867L12.59 33.867ZM15.167 35.125C15.442 35.125 15.633 34.994 15.693 34.795L15.429 34.741C15.391 34.845 15.296 34.9 15.17 34.9C14.986 34.9 14.862 34.784 14.854 34.564L15.712 34.564L15.712 34.474C15.712 34.042 15.449 33.852 15.148 33.852C14.796 33.852 14.568 34.112 14.568 34.491C14.568 34.877 14.796 35.125 15.167 35.125ZM14.855 34.369C14.868 34.205 14.974 34.077 15.149 34.077C15.32 34.077 15.416 34.193 15.433 34.369ZM16.244 34.378C16.244 34.199 16.354 34.096 16.508 34.096C16.658 34.096 16.748 34.195 16.748 34.36L16.748 35.1L17.035 35.1L17.035 34.316C17.035 34.02 16.867 33.852 16.614 33.852C16.433 33.852 16.305 33.94 16.232 34.113L16.229 33.867L15.958 33.867L15.958 35.1L16.244 35.1ZM17.909 33.867L17.671 33.867L17.671 33.574L17.384 33.574L17.384 33.867L17.209 33.867L17.209 34.092L17.384 34.092L17.384 34.777C17.384 34.995 17.515 35.117 17.751 35.117C17.812 35.117 17.88 35.109 17.943 35.09L17.898 34.868C17.87 34.875 17.82 34.883 17.793 34.883C17.706 34.883 17.671 34.842 17.671 34.753L17.671 34.092L17.909 34.092ZM18.48 35.125C18.672 35.125 18.789 35.036 18.843 34.93L18.854 34.93L18.854 35.1L19.128 35.1L19.128 34.276C19.128 33.948 18.857 33.852 18.625 33.852C18.378 33.852 18.176 33.957 18.103 34.174L18.369 34.228C18.398 34.146 18.483 34.073 18.627 34.073C18.767 34.073 18.842 34.143 18.842 34.263L18.842 34.269C18.842 34.354 18.751 34.357 18.537 34.38C18.299 34.405 18.068 34.476 18.068 34.754C18.068 34.996 18.245 35.125 18.48 35.125ZM18.554 34.913C18.433 34.913 18.345 34.857 18.345 34.751C18.345 34.638 18.442 34.591 18.571 34.573C18.645 34.563 18.805 34.543 18.844 34.512L18.844 34.658C18.844 34.795 18.73 34.913 18.554 34.913ZM19.967 35.125C20.244 35.125 20.449 34.975 20.502 34.73L20.234 34.673C20.204 34.807 20.11 34.893 19.969 34.893C19.77 34.893 19.671 34.717 19.671 34.489C19.671 34.259 19.77 34.085 19.969 34.085C20.108 34.085 20.2 34.167 20.231 34.295L20.498 34.239C20.446 33.999 20.242 33.852 19.967 33.852C19.608 33.852 19.378 34.107 19.378 34.49C19.378 34.87 19.608 35.125 19.967 35.125ZM20.748 35.1L21.034 35.1L21.034 33.867L20.748 33.867ZM20.891 33.693C20.982 33.693 21.059 33.623 21.059 33.536C21.059 33.449 20.982 33.379 20.891 33.379C20.799 33.379 20.724 33.449 20.724 33.536C20.724 33.623 20.799 33.693 20.891 33.693ZM21.873 35.125C22.233 35.125 22.463 34.87 22.463 34.49C22.463 34.107 22.233 33.852 21.873 33.852C21.514 33.852 21.285 34.107 21.285 34.49C21.285 34.87 21.514 35.125 21.873 35.125ZM21.873 34.893C21.674 34.893 21.577 34.714 21.577 34.489C21.577 34.262 21.674 34.085 21.873 34.085C22.074 34.085 22.172 34.262 22.172 34.489C22.172 34.714 22.074 34.893 21.873 34.893ZM21.764 33.71L21.972 33.71L22.196 33.372L21.917 33.372ZM23 34.378C23 34.199 23.11 34.096 23.263 34.096C23.413 34.096 23.504 34.195 23.504 34.36L23.504 35.1L23.79 35.1L23.79 34.316C23.79 34.02 23.623 33.852 23.369 33.852C23.188 33.852 23.061 33.94 22.988 34.113L22.984 33.867L22.713 33.867L22.713 35.1L23 35.1Z"],[[0,0,0,0],"M32.5 35.25L53.5 35.25C54.605 35.25 55.5 34.355 55.5 33.25L55.5 6.75C55.5 5.645 54.605 4.75 53.5 4.75L32.5 4.75C31.395 4.75 30.5 5.645 30.5 6.75L30.5 33.25C30.5 34.355 31.395 35.25 32.5 35.25Z"]],"cut":"M3 40L57 40C58.657 40 60 38.657 60 37L60 3C60 1.343 58.657 0 57 0L3 0C1.343 0 0 1.343 0 3L0 37C0 38.657 1.343 40 3 40Z","glifos":{"2":[0.21739,"M0.0248 -0L0.1943 -0L0.1943 -0.0336L0.0792 -0.0336L0.0792 -0.0357L0.1295 -0.0882C0.1773 -0.1364 0.1903 -0.159 0.1903 -0.1871C0.1903 -0.2286 0.1566 -0.2601 0.1078 -0.2601C0.0598 -0.2601 0.0245 -0.2288 0.0245 -0.1819L0.0622 -0.1819C0.0622 -0.2095 0.0798 -0.2272 0.1071 -0.2272C0.1332 -0.2272 0.1526 -0.2114 0.1526 -0.1857C0.1526 -0.1631 0.1387 -0.1466 0.112 -0.1185L0.0248 -0.0284Z"],"3":[0.22118,"M0.1108 0.0034C0.1633 0.0034 0.2017 -0.0279 0.2017 -0.0705C0.2017 -0.1027 0.1824 -0.1261 0.1481 -0.1314L0.1481 -0.1333C0.175 -0.1404 0.1924 -0.1612 0.1924 -0.1902C0.1924 -0.2279 0.1612 -0.2601 0.1118 -0.2601C0.0643 -0.2601 0.0265 -0.2313 0.0253 -0.1898L0.0632 -0.1898C0.0641 -0.2133 0.0863 -0.2272 0.1111 -0.2272C0.1371 -0.2272 0.1542 -0.2115 0.1542 -0.1879C0.1542 -0.1635 0.1345 -0.1473 0.1063 -0.1473L0.0844 -0.1473L0.0844 -0.1152L0.1063 -0.1152C0.1416 -0.1152 0.1619 -0.0973 0.1619 -0.0718C0.1619 -0.047 0.1404 -0.0303 0.1104 -0.0303C0.0829 -0.0303 0.0613 -0.0444 0.0598 -0.0672L0.02 -0.0672C0.0214 -0.0251 0.0586 0.0034 0.1108 0.0034Z"],"4":[0.23151,"M0.0196 -0.05L0.1411 -0.05L0.1411 -0L0.1788 -0L0.1788 -0.05L0.2126 -0.05L0.2126 -0.0834L0.1788 -0.0834L0.1788 -0.2567L0.1302 -0.2567L0.0196 -0.0816ZM0.1414 -0.0834L0.0606 -0.0834L0.0606 -0.0854L0.1394 -0.21L0.1414 -0.21Z"],"5":[0.21807,"M0.1101 0.0034C0.1617 0.0034 0.1988 -0.0331 0.1988 -0.083C0.1988 -0.1326 0.1643 -0.1685 0.1175 -0.1685C0.0982 -0.1685 0.0804 -0.1614 0.0705 -0.1514L0.0691 -0.1514L0.0772 -0.2231L0.186 -0.2231L0.186 -0.2567L0.0443 -0.2567L0.03 -0.127L0.0661 -0.1218C0.0756 -0.1302 0.0927 -0.1363 0.1083 -0.1363C0.1385 -0.1363 0.1604 -0.1135 0.1604 -0.0823C0.1604 -0.0515 0.1392 -0.0296 0.1101 -0.0296C0.0854 -0.0296 0.0655 -0.0451 0.0637 -0.0672L0.0255 -0.0672C0.027 -0.0264 0.0624 0.0034 0.1101 0.0034Z"],"6":[0.22221,"M0.1135 0.0034C0.1673 0.0034 0.2029 -0.0346 0.2029 -0.0839C0.2029 -0.133 0.1673 -0.1681 0.1228 -0.1681C0.0958 -0.1681 0.0723 -0.155 0.0593 -0.1333L0.0574 -0.1333C0.0574 -0.1914 0.0791 -0.2257 0.1168 -0.2257C0.1412 -0.2257 0.1568 -0.2107 0.1619 -0.1898L0.2005 -0.1898C0.1946 -0.2308 0.1623 -0.2601 0.1168 -0.2601C0.0568 -0.2601 0.0195 -0.2088 0.0195 -0.1197C0.0195 -0.0253 0.0675 0.0034 0.1135 0.0034ZM0.1133 -0.0296C0.0839 -0.0296 0.0622 -0.0544 0.0622 -0.083C0.0622 -0.1114 0.0849 -0.1363 0.114 -0.1363C0.1431 -0.1363 0.1647 -0.1128 0.1647 -0.0834C0.1647 -0.0532 0.1423 -0.0296 0.1133 -0.0296Z"],"7":[0.20154,"M0.0331 -0L0.0742 -0L0.1859 -0.2217L0.1859 -0.2567L0.0155 -0.2567L0.0155 -0.2231L0.1447 -0.2231L0.1447 -0.221Z"],"8":[0.22204,"M0.1109 0.0034C0.1645 0.0034 0.2027 -0.0267 0.2027 -0.0684C0.2027 -0.1008 0.1797 -0.128 0.1509 -0.1332L0.1509 -0.1345C0.1759 -0.1407 0.1931 -0.1642 0.1931 -0.1917C0.1931 -0.2308 0.158 -0.2601 0.1109 -0.2601C0.0634 -0.2601 0.0288 -0.231 0.0288 -0.1917C0.0288 -0.1642 0.0455 -0.1407 0.0713 -0.1345L0.0713 -0.1332C0.0417 -0.128 0.0195 -0.1008 0.0195 -0.0684C0.0195 -0.0267 0.057 0.0034 0.1109 0.0034ZM0.1109 -0.0284C0.0791 -0.0284 0.0591 -0.0455 0.0591 -0.071C0.0591 -0.0975 0.0808 -0.1164 0.1109 -0.1164C0.1406 -0.1164 0.1626 -0.0975 0.1626 -0.071C0.1626 -0.0455 0.1423 -0.0284 0.1109 -0.0284ZM0.1109 -0.1476C0.0851 -0.1476 0.067 -0.164 0.067 -0.1881C0.067 -0.2122 0.0846 -0.2279 0.1109 -0.2279C0.1369 -0.2279 0.1549 -0.212 0.1549 -0.1881C0.1549 -0.164 0.1363 -0.1476 0.1109 -0.1476Z"],"9":[0.22221,"M0.1058 0.0036C0.1655 0.0036 0.2029 -0.0479 0.2029 -0.1371C0.2029 -0.2313 0.1547 -0.2596 0.1094 -0.2603C0.0553 -0.261 0.0195 -0.2222 0.0195 -0.1729C0.0195 -0.124 0.0549 -0.0887 0.0997 -0.0887C0.127 -0.0887 0.1502 -0.1021 0.1633 -0.1235L0.1652 -0.1235C0.1652 -0.0651 0.1431 -0.0308 0.1058 -0.0308C0.081 -0.0308 0.0655 -0.0462 0.0606 -0.0674L0.0217 -0.0674C0.0274 -0.0258 0.0598 0.0036 0.1058 0.0036ZM0.1082 -0.1206C0.0791 -0.1206 0.0579 -0.1438 0.0579 -0.1736C0.0579 -0.2033 0.0799 -0.227 0.109 -0.227C0.1387 -0.227 0.1604 -0.2021 0.1604 -0.1741C0.1604 -0.1456 0.1375 -0.1206 0.1082 -0.1206Z"],"A":[0.25011,"M0.0088 -0L0.0513 -0L0.0742 -0.0677L0.1752 -0.0677L0.1988 -0L0.2413 -0L0.1483 -0.2567L0.1001 -0.2567ZM0.0854 -0.1004L0.0997 -0.1428C0.1061 -0.1624 0.114 -0.1891 0.124 -0.2258C0.1342 -0.1895 0.1419 -0.1633 0.1488 -0.1428L0.1636 -0.1004Z"],"B":[0.23168,"M0.0284 -0L0.1271 -0C0.1867 -0 0.2138 -0.0298 0.2138 -0.0692C0.2138 -0.1087 0.186 -0.1311 0.1604 -0.1325L0.1604 -0.135C0.1841 -0.1409 0.2038 -0.1573 0.2038 -0.1893C0.2038 -0.2272 0.1774 -0.2567 0.123 -0.2567L0.0284 -0.2567ZM0.0677 -0.0338L0.0677 -0.1152L0.1247 -0.1152C0.1554 -0.1152 0.1748 -0.0954 0.1748 -0.0711C0.1748 -0.0498 0.16 -0.0338 0.1232 -0.0338ZM0.0677 -0.1456L0.0677 -0.2231L0.1202 -0.2231C0.1507 -0.2231 0.1652 -0.2071 0.1652 -0.186C0.1652 -0.1614 0.1452 -0.1456 0.1192 -0.1456Z"],"C":[0.25873,"M0.135 0.0034C0.1917 0.0034 0.2331 -0.0324 0.241 -0.0832L0.2014 -0.0832C0.1948 -0.0505 0.1674 -0.0324 0.1354 -0.0324C0.0915 -0.0324 0.0584 -0.0658 0.0584 -0.1282C0.0584 -0.1902 0.0913 -0.2243 0.1354 -0.2243C0.1674 -0.2243 0.1948 -0.2064 0.2014 -0.1736L0.2408 -0.1736C0.2322 -0.2281 0.1891 -0.2601 0.135 -0.2601C0.0686 -0.2601 0.0195 -0.2105 0.0195 -0.1282C0.0195 -0.0462 0.0684 0.0034 0.135 0.0034Z"],"D":[0.25459,"M0.112 -0C0.19 -0 0.2353 -0.0484 0.2353 -0.1287C0.2353 -0.2084 0.19 -0.2567 0.1144 -0.2567L0.0284 -0.2567L0.0284 -0ZM0.0677 -0.0345L0.0677 -0.2222L0.1118 -0.2222C0.1678 -0.2222 0.1967 -0.189 0.1967 -0.1287C0.1967 -0.0679 0.1678 -0.0345 0.1097 -0.0345Z"],"E":[0.21273,"M0.0284 -0L0.191 -0L0.191 -0.0338L0.0677 -0.0338L0.0677 -0.1128L0.1814 -0.1128L0.1814 -0.1464L0.0677 -0.1464L0.0677 -0.2229L0.19 -0.2229L0.19 -0.2567L0.0284 -0.2567Z"],"F":[0.20791,"M0.0284 -0L0.0677 -0L0.0677 -0.1068L0.1766 -0.1068L0.1766 -0.1404L0.0677 -0.1404L0.0677 -0.2229L0.1881 -0.2229L0.1881 -0.2567L0.0284 -0.2567Z"],"G":[0.26372,"M0.1363 0.0034C0.1984 0.0034 0.2434 -0.0372 0.2434 -0.1021L0.2434 -0.1316L0.1421 -0.1316L0.1421 -0.0992L0.205 -0.0992C0.2041 -0.0582 0.1771 -0.0324 0.1364 -0.0324C0.0911 -0.0324 0.0584 -0.0665 0.0584 -0.1283C0.0584 -0.1903 0.0916 -0.2243 0.1349 -0.2243C0.1686 -0.2243 0.1915 -0.2055 0.2008 -0.1755L0.2412 -0.1755C0.2325 -0.2255 0.1898 -0.2601 0.1345 -0.2601C0.068 -0.2601 0.0195 -0.2102 0.0195 -0.1282C0.0195 -0.047 0.0665 0.0034 0.1363 0.0034Z"],"H":[0.26269,"M0.0284 -0L0.0677 -0L0.0677 -0.1144L0.1948 -0.1144L0.1948 -0L0.2343 -0L0.2343 -0.2567L0.1948 -0.2567L0.1948 -0.1481L0.0677 -0.1481L0.0677 -0.2567L0.0284 -0.2567Z"],"J":[0.20292,"M0.0951 0.0034C0.143 0.0034 0.1745 -0.0246 0.1745 -0.0748L0.1745 -0.2567L0.1354 -0.2567L0.1354 -0.0744C0.1354 -0.0453 0.1194 -0.0298 0.0951 -0.0298C0.0708 -0.0298 0.0548 -0.0453 0.0548 -0.0744L0.0548 -0.0889L0.0153 -0.0889L0.0153 -0.0746C0.0153 -0.0246 0.0472 0.0034 0.0951 0.0034Z"],"K":[0.24253,"M0.0284 -0L0.0677 -0L0.0677 -0.0806L0.1037 -0.1192L0.1866 -0L0.2331 -0L0.1311 -0.1456L0.232 -0.2567L0.1821 -0.2567L0.1101 -0.1769C0.0937 -0.1585 0.0803 -0.1419 0.0672 -0.1235L0.0677 -0.1747L0.0677 -0.2567L0.0284 -0.2567Z"],"M":[0.32194,"M0.0284 -0L0.0667 -0L0.0667 -0.1381C0.0667 -0.1578 0.0658 -0.1907 0.0651 -0.2176C0.0749 -0.1859 0.0851 -0.1537 0.091 -0.1381L0.1442 -0L0.1778 -0L0.2303 -0.1381C0.2362 -0.1542 0.2468 -0.1872 0.256 -0.2184C0.2555 -0.1898 0.2546 -0.1571 0.2546 -0.1381L0.2546 -0L0.2937 -0L0.2937 -0.2567L0.2355 -0.2567L0.1804 -0.1094C0.1754 -0.0953 0.1673 -0.0667 0.1612 -0.0438C0.1554 -0.0672 0.1473 -0.0956 0.1423 -0.1094L0.0863 -0.2567L0.0284 -0.2567Z"],"N":[0.26682,"M0.0284 -0L0.0682 -0L0.0682 -0.1369C0.0682 -0.1502 0.0668 -0.1767 0.0653 -0.2089C0.0839 -0.1745 0.0937 -0.1568 0.1063 -0.1366L0.1929 -0L0.2384 -0L0.2384 -0.2567L0.1986 -0.2567L0.1986 -0.1106C0.1986 -0.0958 0.1993 -0.0718 0.2012 -0.047C0.1898 -0.0717 0.1783 -0.0911 0.1704 -0.1039L0.0737 -0.2567L0.0284 -0.2567Z"],"P":[0.22634,"M0.0284 -0L0.0677 -0L0.0677 -0.0899L0.1201 -0.0899C0.1797 -0.0899 0.2093 -0.1259 0.2093 -0.1733C0.2093 -0.2207 0.1798 -0.2567 0.1204 -0.2567L0.0284 -0.2567ZM0.0677 -0.1232L0.0677 -0.2231L0.1159 -0.2231C0.154 -0.2231 0.1695 -0.2022 0.1695 -0.1733C0.1695 -0.1443 0.154 -0.1232 0.1163 -0.1232Z"],"Q":[0.27113,"M0.1354 0.0034C0.1519 0.0034 0.1673 0.0003 0.1812 -0.0055L0.2031 0.0233L0.2422 0.0233L0.2079 -0.0217C0.2346 -0.0441 0.251 -0.0806 0.251 -0.1282C0.251 -0.2105 0.2019 -0.2601 0.1354 -0.2601C0.0687 -0.2601 0.0195 -0.2105 0.0195 -0.1282C0.0195 -0.0462 0.0687 0.0034 0.1354 0.0034ZM0.1228 -0.0829L0.1586 -0.0358C0.1512 -0.0336 0.1435 -0.0324 0.1354 -0.0324C0.0913 -0.0324 0.0584 -0.0661 0.0584 -0.1282C0.0584 -0.1903 0.0913 -0.2243 0.1354 -0.2243C0.1791 -0.2243 0.212 -0.1905 0.212 -0.1282C0.212 -0.0932 0.2017 -0.0674 0.1848 -0.0513L0.1605 -0.0829Z"],"R":[0.22858,"M0.0284 -0L0.0677 -0L0.0677 -0.097L0.1201 -0.097C0.1208 -0.097 0.1216 -0.097 0.1223 -0.097L0.1743 -0L0.2189 -0L0.1624 -0.1037C0.1936 -0.1154 0.2093 -0.1416 0.2093 -0.176C0.2093 -0.2234 0.1798 -0.2567 0.1204 -0.2567L0.0284 -0.2567ZM0.0677 -0.1306L0.0677 -0.2231L0.1159 -0.2231C0.1538 -0.2231 0.1695 -0.205 0.1695 -0.176C0.1695 -0.1473 0.1538 -0.1306 0.1163 -0.1306Z"],"S":[0.22789,"M0.1145 0.0043C0.1748 0.0043 0.2096 -0.0274 0.2096 -0.071C0.2096 -0.1173 0.1685 -0.1349 0.1357 -0.1433L0.1108 -0.1499C0.0911 -0.155 0.0646 -0.1642 0.0646 -0.1884C0.0646 -0.2102 0.0842 -0.226 0.1154 -0.226C0.1445 -0.226 0.1654 -0.2126 0.1679 -0.1891L0.2062 -0.1891C0.205 -0.23 0.169 -0.2601 0.1163 -0.2601C0.0646 -0.2601 0.0253 -0.2306 0.0253 -0.1862C0.0253 -0.1511 0.0501 -0.1295 0.0922 -0.1183L0.1221 -0.1101C0.1497 -0.1027 0.1709 -0.0939 0.1709 -0.0715C0.1709 -0.0467 0.1469 -0.0301 0.1144 -0.0301C0.0847 -0.0301 0.0599 -0.0432 0.0577 -0.0713L0.0183 -0.0713C0.0207 -0.0245 0.0568 0.0043 0.1145 0.0043Z"],"T":[0.2303,"M0.0155 -0.2229L0.0956 -0.2229L0.0956 -0L0.135 -0L0.135 -0.2229L0.2148 -0.2229L0.2148 -0.2567L0.0155 -0.2567Z"],"V":[0.25011,"M0.1016 -0L0.1497 -0L0.2413 -0.2567L0.1988 -0.2567L0.1502 -0.1139C0.1438 -0.0944 0.1359 -0.068 0.1259 -0.0315C0.1158 -0.0674 0.1077 -0.0944 0.1011 -0.1139L0.0512 -0.2567L0.0088 -0.2567Z"],"W":[0.35381,"M0.0784 -0L0.1239 -0L0.1645 -0.1521C0.1695 -0.171 0.1729 -0.19 0.1767 -0.211C0.1805 -0.1888 0.1845 -0.1693 0.189 -0.1521L0.2298 -0L0.2751 -0L0.345 -0.2567L0.3033 -0.2567L0.2663 -0.1096C0.261 -0.0872 0.2561 -0.0627 0.2517 -0.0384C0.2468 -0.0627 0.242 -0.0872 0.2362 -0.1096L0.1984 -0.2567L0.1554 -0.2567L0.1173 -0.1096C0.1114 -0.087 0.1065 -0.0622 0.1018 -0.0374C0.0975 -0.0622 0.0927 -0.087 0.0872 -0.1096L0.0501 -0.2567L0.0088 -0.2567Z"],"X":[0.24719,"M0.0095 -0L0.0546 -0L0.097 -0.0613C0.1099 -0.0801 0.1159 -0.0899 0.1237 -0.1047C0.1316 -0.0896 0.1373 -0.0799 0.15 -0.0613L0.1919 -0L0.2377 -0L0.1468 -0.1326L0.232 -0.2567L0.1874 -0.2567L0.1528 -0.206C0.1387 -0.1852 0.1323 -0.1736 0.124 -0.1574C0.1158 -0.1738 0.1097 -0.185 0.0956 -0.206L0.0617 -0.2567L0.016 -0.2567L0.1015 -0.1314Z"],"Y":[0.24564,"M0.1034 -0L0.1426 -0L0.1426 -0.1021L0.2369 -0.2567L0.1912 -0.2567L0.1435 -0.1748C0.1359 -0.1619 0.1297 -0.1504 0.1233 -0.1349C0.117 -0.15 0.1108 -0.1614 0.1028 -0.1748L0.0546 -0.2567L0.0088 -0.2567L0.1034 -0.1021Z"],"Z":[0.226,"M0.0215 -0L0.2055 -0L0.2055 -0.0338L0.1182 -0.0338C0.1009 -0.0338 0.0839 -0.0338 0.0668 -0.0329C0.0767 -0.0453 0.0865 -0.0579 0.0951 -0.0705L0.2045 -0.2305L0.2045 -0.2567L0.0205 -0.2567L0.0205 -0.2229L0.1085 -0.2229C0.1254 -0.2229 0.1423 -0.2229 0.1592 -0.2238C0.1499 -0.212 0.1407 -0.2003 0.1326 -0.1886L0.0215 -0.0258Z"]},"qr":[32.7,6.949999999999999,20.6],"cod":[43,32.6,6]};
var PT=72/25.4, NEGRO=[0,0,0,1];
function url(cod){ return 'https://app.electrobc.com.ar/t/'+cod; }
// Todas las formas del sticker en mm, con el origen arriba a la izquierda del corte
function formas(cod){
  var q=qrcode(0,'M'); q.addData(url(cod)); q.make(); var n=q.getModuleCount(), u=T.qr[2]/n, d='';
  for(var r=0;r<n;r++) for(var c=0;c<n;c++){ if(!q.isDark(r,c)) continue; var e=c; while(e<n&&q.isDark(r,e)) e++;
    var x=T.qr[0]+c*u, y=T.qr[1]+r*u, x2=T.qr[0]+e*u, y2=y+u*1.01;
    d+='M'+N(x)+' '+N(y)+'L'+N(x2)+' '+N(y)+'L'+N(x2)+' '+N(y2)+'L'+N(x)+' '+N(y2)+'Z'; c=e; }
  return T.items.concat([[NEGRO,d],[NEGRO,letras(cod)]]);
}
function letras(s){ // el código, centrado debajo del QR
  var pt=T.cod[2], w=0, t='', i; for(i=0;i<s.length;i++) w+=T.glifos[s[i]][0]*pt;
  var x=T.cod[0]-w/2; for(i=0;i<s.length;i++){ t+=mover(T.glifos[s[i]][1],x,T.cod[1],pt); x+=T.glifos[s[i]][0]*pt; } return t; }
function N(v){ return String(Math.round(v*1000)/1000); }
function cada(d,fn){ return d.replace(/([MLCZ])([^MLCZ]*)/g,function(_,o,a){ var v=a.trim()?a.trim().split(/\s+/).map(Number):[]; return fn(o,v); }); }
function mover(d,dx,dy,k){ return cada(d,function(o,v){ return o+v.map(function(n,i){ return N(n*k+(i%2?dy:dx)); }).join(' '); }); }
function rgb(c){ // colores de pantalla de la marca
  if(c[1]>.5) return '#EC6C0C'; return c[3]>.5?'#121211':'#FFFFFF'; }
function svg(cod){
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+T.w+' '+T.h+'" role="img" aria-label="Sticker '+cod+'"><g>'+formas(cod).map(function(f){ return '<path fill="'+rgb(f[0])+'" d="'+f[1]+'"/>'; }).join('')+'</g></svg>';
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
function pdfSticker(cods){ // un código o una lista: una página por sticker
  cods=[].concat(cods); var hechas={};
  return pdf(cods.map(function(cod){ return hechas[cod]||(hechas[cod]=formas(cod).map(function(f){ return f[0].join(' ')+' k\n'+ops(f[1])+'f\n'; }).join('')); }),'','Stickers de tablero Electro BC 60x40 mm'); }
function pdfCorte(){ return pdf(['/CutContour CS 1 SCN .25 w\n'+ops(T.cut)+'S\n'],'/ColorSpace<</CutContour[/Separation/CutContour/DeviceCMYK<</FunctionType 2/Domain[0 1]/C0[0 0 0 0]/C1[0 1 0 0]/N 1>>]>>','Linea de corte 60x40 mm'); }
function codigo(){ var A='23456789ABCDEFGHJKMNPQRSTVWXYZ', s=''; while(s.length<6){ var r=crypto.getRandomValues(new Uint8Array(1))[0]; if(r<240) s+=A[r%30]; } return s; }
window.EbcSticker={url:url,svg:svg,pdfSticker:pdfSticker,pdfCorte:pdfCorte,codigo:codigo};
})();
