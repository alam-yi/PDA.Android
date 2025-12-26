/**
 * 共用的get请求方法
 * @param {string} url - 请求的相对路径
 * @param {Object} arg - 请求参数
 */
function getRequest(url, arg = {}) {
	return new Promise((resolve, reject) => {
		console.info(uni.getStorageSync('baseUrl') + url + arg);
		uni.request({
			url: uni.getStorageSync('baseUrl') + url + arg,
			method: 'GET',
			success: (res) => {
				if (res.statusCode === 200) {
					resolve(res.data);
				} else {
					reject(handleResponse(res.data));
				}
			},
			fail: (error) => {
				reject(error);
			},
		});
	});
}

/**
 * 共用的post请求方法
 * @param {string} url - 请求的相对路径
 * @param {Object} params - 请求参数
 */
function postRequest(url, params = {}) {
	// 返回一个Promise，以便可以使用.then()或await来处理响应
	return new Promise((resolve, reject) => {
		console.info(uni.getStorageSync('baseUrl') + url);
		// 使用uni.request发送POST请求
		uni.request({
			url: uni.getStorageSync('baseUrl') + url,
			method: 'POST',
			data: params,
			success: (res) => {
				if (res.statusCode === 200) {
					resolve(res.data);
				} else {
					reject(handleResponse(res.data));
				}
			},
			fail: (err) => {
				reject(err);
			}
		});
	});
}

export {
	getRequest,
	postRequest
}


function handleResponse(content) {
	const doc = new HTMLParser(content.trim());
	var msg = doc._tagElements.P[1].innerHTML;
	return msg.replace('服务器处理请求时遇到错误。', '').replace('异常堆栈跟踪为:', '').replace('有关详细信息，请参见服务器日志。', '');
	// let regex = /异常消息为“(.+?)”。有关详细信息/;
	// let match = msg.match(regex);
	// console.info(match);
	// if (match) {
	// 	return match[1];
	// } 
	// return '错误内容获取失败：' + content;
}

var rdecodeEntity = /&quot;|&lt;|&gt;|&amp;|&nbsp;|&apos;|&#(\d+);|&#(\d+)/g;
var rhtmlSpace = /\u00a0/g;

function HTMLParser(html) {
	if (!(this instanceof HTMLParser)) {
		return new HTMLParser(html);
	}
	var elements = this._elements = [];
	var rawElements = [];
	var tagElements = this._tagElements = {};
	var idElements = this._idElements = {};

	html = html || '';
	html.replace(/(<([\w-]+)[^>]*(\/)?>)|(<\/([\w-]+)[^>]*>)/g,
		function(all, startTag, startTagName, selfClosing,
			endTag, endTagName, index) {
			if (startTagName) {
				(selfClosing ? elements : rawElements).push({
					tagName: startTagName.toUpperCase(),
					startIndex: index,
					selfClosing: !!selfClosing,
					tagContent: startTag
				});
				return;
			}

			var startTagIndex = lastIndexOfTagName(rawElements, endTagName.toUpperCase());
			if (startTagIndex == -1) {
				return;
			}

			setElement(rawElements[startTagIndex], index, endTag.length);
			for (var i = rawElements.length - 1; i > startTagIndex; i--) {
				setElement(rawElements[i], index);
			}

			rawElements = rawElements.slice(0, startTagIndex);
		});

	var htmlLength = html.length;
	for (var i = 0, len = rawElements.length; i < len; i++) {
		setElement(rawElements[i], htmlLength);
	}

	function setElement(elem, endIndex, endTagLength) {
		elem.endIndex = endIndex + (endTagLength || 0);
		elem.outerHTML = html.substring(elem.startIndex, elem.endIndex);
		elem.innerHTML = html.substring(elem.startIndex + elem.tagContent.length, endIndex);
		setAttributes(elem);
		elements.push(elem);
	}

	function setAttributes(elem) {
		var attributes = elem.attributes = {};
		if (/<[\w-]+([^>]+)\/?>/.test(elem.tagContent)) {
			RegExp.$1.replace(/([\w-]+)=((['"])([\w\W]*?)\3|([^\s]*))/g, function() {
				attributes[arguments[1]] = decodeHTML(arguments[4] || arguments[5]);
			});
		}
	}

	elements.forEach(function(elem) {
		var attrs = elem.attributes;
		if (attrs.id) {
			elem.id = attrs.id;
			idElements[attrs.id] = elem;
		}

		if (attrs['class']) {
			elem.className = attrs['class'].split(/\s+/g);
		}

		var elems = tagElements[elem.tagName];
		if (elems) {
			elems.push(elem);
		} else {
			tagElements[elem.tagName] = [elem];
		}
	});

}

function lastIndexOfTagName(elements, tagName) {
	for (var i = elements.length - 1; i > -1; i--) {
		if (elements[i].tagName == tagName) {
			return i;
		}
	}
	return -1;
}

function decodeHTML(html) {
	return html ? html.replace(rdecodeEntity, fdecodeEntity).replace(rhtmlSpace, ' ') : '';
}

function fdecodeEntity(matched, charCode, lastCharCode) {
	if (!charCode && !lastCharCode) {
		return decodeEntities[matched] || matched;
	}
	return String.fromCharCode(charCode || lastCharCode);
}