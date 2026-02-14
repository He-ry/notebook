# OpenAPI definition


**简介**:OpenAPI definition


**HOST**:http://localhost:9999


**联系人**:


**Version**:v0

 


[TOC]






# 文件上传


## 上传文件


**接口地址**:`/file`


**请求方式**:`POST`


**请求数据类型**:`application/x-www-form-urlencoded,application/json`


**响应数据类型**:`*/*`


**接口描述**:


**请求参数**:


| 参数名称 | 参数说明 | 请求类型    | 是否必须 | 数据类型 | schema |
| -------- | -------- | ----- | -------- | -------- | ------ |
|file||query|true|file||


**响应状态**:


| 状态码 | 说明 | schema |
| -------- | -------- | ----- | 
|200|OK|ResultFileUploadVO|


**响应参数**:


| 参数名称 | 参数说明 | 类型 | schema |
| -------- | -------- | ----- |----- | 
|code||integer(int32)|integer(int32)|
|message||string||
|data||FileUploadVO|FileUploadVO|
|&emsp;&emsp;id|文件ID|string||
|&emsp;&emsp;fileName|文件名|string||
|&emsp;&emsp;originalFileName|原始文件名|string||
|&emsp;&emsp;fileSize|文件大小（字节）|integer(int64)||
|&emsp;&emsp;thumbnail|缩略图|string||
|&emsp;&emsp;url|访问路径 / 封面地址|string||


**响应示例**:
```javascript
{
	"code": 0,
	"message": "",
	"data": {
		"id": "",
		"fileName": "",
		"originalFileName": "",
		"fileSize": 0,
		"thumbnail": "",
		"url": ""
	}
}
```


## 删除文件


**接口地址**:`/file/{id}`


**请求方式**:`DELETE`


**请求数据类型**:`application/x-www-form-urlencoded`


**响应数据类型**:`*/*`


**接口描述**:


**请求参数**:


| 参数名称 | 参数说明 | 请求类型    | 是否必须 | 数据类型 | schema |
| -------- | -------- | ----- | -------- | -------- | ------ |
|id||path|true|string||


**响应状态**:


| 状态码 | 说明 | schema |
| -------- | -------- | ----- | 
|200|OK|ResultFileUploadVO|


**响应参数**:


| 参数名称 | 参数说明 | 类型 | schema |
| -------- | -------- | ----- |----- | 
|code||integer(int32)|integer(int32)|
|message||string||
|data||FileUploadVO|FileUploadVO|
|&emsp;&emsp;id|文件ID|string||
|&emsp;&emsp;fileName|文件名|string||
|&emsp;&emsp;originalFileName|原始文件名|string||
|&emsp;&emsp;fileSize|文件大小（字节）|integer(int64)||
|&emsp;&emsp;thumbnail|缩略图|string||
|&emsp;&emsp;url|访问路径 / 封面地址|string||


**响应示例**:
```javascript
{
	"code": 0,
	"message": "",
	"data": {
		"id": "",
		"fileName": "",
		"originalFileName": "",
		"fileSize": 0,
		"thumbnail": "",
		"url": ""
	}
}
```


# Conversation Controller


## 多轮对话


**接口地址**:`/conversation/chat`


**请求方式**:`POST`


**请求数据类型**:`application/x-www-form-urlencoded,application/json`


**响应数据类型**:`text/event-stream`


**接口描述**:<p>发送消息进行多轮对话，SSE流式返回</p>



**请求示例**:


```javascript
{
  "notebookId": "",
  "content": ""
}
```


**请求参数**:


| 参数名称 | 参数说明 | 请求类型    | 是否必须 | 数据类型 | schema |
| -------- | -------- | ----- | -------- | -------- | ------ |
|chatRequestDTO|对话请求|body|true|ChatRequestDTO|ChatRequestDTO|
|&emsp;&emsp;notebookId|笔记本ID||true|string||
|&emsp;&emsp;content|用户消息内容||true|string||


**响应状态**:


| 状态码 | 说明 | schema |
| -------- | -------- | ----- | 
|200|OK||


**响应参数**:


暂无


**响应示例**:
```javascript

```


## 获取笔记本对话记录


**接口地址**:`/conversation/messages/{notebookId}`


**请求方式**:`GET`


**请求数据类型**:`application/x-www-form-urlencoded`


**响应数据类型**:`*/*`


**接口描述**:<p>根据笔记本ID获取所有对话消息</p>



**请求参数**:


| 参数名称 | 参数说明 | 请求类型    | 是否必须 | 数据类型 | schema |
| -------- | -------- | ----- | -------- | -------- | ------ |
|notebookId|笔记本ID|path|true|string||


**响应状态**:


| 状态码 | 说明 | schema |
| -------- | -------- | ----- | 
|200|OK|ResultListMessageVO|


**响应参数**:


| 参数名称 | 参数说明 | 类型 | schema |
| -------- | -------- | ----- |----- | 
|code||integer(int32)|integer(int32)|
|message||string||
|data||array|MessageVO|
|&emsp;&emsp;id|消息ID|string||
|&emsp;&emsp;conversationId|会话ID|string||
|&emsp;&emsp;sender|发送者（user、model）|string||
|&emsp;&emsp;role|角色（assistant / system / user）|string||
|&emsp;&emsp;content|消息内容（JSON格式）|JsonNode|JsonNode|
|&emsp;&emsp;messageOrder|消息顺序|integer(int32)||
|&emsp;&emsp;likes|点赞数|integer(int32)||
|&emsp;&emsp;dislikes|点踩数|integer(int32)||
|&emsp;&emsp;note|笔记|string||
|&emsp;&emsp;createdAt|创建时间|string(date-time)||


**响应示例**:
```javascript
{
	"code": 0,
	"message": "",
	"data": [
		{
			"id": "",
			"conversationId": "",
			"sender": "",
			"role": "",
			"content": {},
			"messageOrder": 0,
			"likes": 0,
			"dislikes": 0,
			"note": "",
			"createdAt": ""
		}
	]
}
```


# File Parser Controller


## 解析文件内容


**接口地址**:`/parser/parse`


**请求方式**:`POST`


**请求数据类型**:`application/x-www-form-urlencoded,application/json`


**响应数据类型**:`*/*`


**接口描述**:


**请求参数**:


| 参数名称 | 参数说明 | 请求类型    | 是否必须 | 数据类型 | schema |
| -------- | -------- | ----- | -------- | -------- | ------ |
|file|文件|query|true|file||


**响应状态**:


| 状态码 | 说明 | schema |
| -------- | -------- | ----- | 
|200|OK|ResultString|


**响应参数**:


| 参数名称 | 参数说明 | 类型 | schema |
| -------- | -------- | ----- |----- | 
|code||integer(int32)|integer(int32)|
|message||string||
|data||string||


**响应示例**:
```javascript
{
	"code": 0,
	"message": "",
	"data": ""
}
```


# Notebook Controller


## 根据ID查询笔记本


**接口地址**:`/notebook/{id}`


**请求方式**:`GET`


**请求数据类型**:`application/x-www-form-urlencoded`


**响应数据类型**:`*/*`


**接口描述**:


**请求参数**:


| 参数名称 | 参数说明 | 请求类型    | 是否必须 | 数据类型 | schema |
| -------- | -------- | ----- | -------- | -------- | ------ |
|id|笔记本ID|path|true|string||


**响应状态**:


| 状态码 | 说明 | schema |
| -------- | -------- | ----- | 
|200|OK|ResultNotebookVO|


**响应参数**:


| 参数名称 | 参数说明 | 类型 | schema |
| -------- | -------- | ----- |----- | 
|code||integer(int32)|integer(int32)|
|message||string||
|data||NotebookVO|NotebookVO|
|&emsp;&emsp;id|笔记本ID|string||
|&emsp;&emsp;name|笔记本名称|string||
|&emsp;&emsp;isFeatured|是否精选（1-是，0-否）|integer(int32)||
|&emsp;&emsp;cover|封面图片URL|string||
|&emsp;&emsp;summary|摘要|string||
|&emsp;&emsp;sourceCount|资料数量|integer(int32)||
|&emsp;&emsp;noteCount|笔记数量|integer(int32)||
|&emsp;&emsp;createdAt|创建时间|string(date-time)||
|&emsp;&emsp;updatedAt|更新时间|string(date-time)||


**响应示例**:
```javascript
{
	"code": 0,
	"message": "",
	"data": {
		"id": "",
		"name": "",
		"isFeatured": 0,
		"cover": "",
		"summary": "",
		"sourceCount": 0,
		"noteCount": 0,
		"createdAt": "",
		"updatedAt": ""
	}
}
```


## 删除笔记本


**接口地址**:`/notebook/{id}`


**请求方式**:`DELETE`


**请求数据类型**:`application/x-www-form-urlencoded`


**响应数据类型**:`*/*`


**接口描述**:


**请求参数**:


| 参数名称 | 参数说明 | 请求类型    | 是否必须 | 数据类型 | schema |
| -------- | -------- | ----- | -------- | -------- | ------ |
|id|笔记本ID|path|true|string||


**响应状态**:


| 状态码 | 说明 | schema |
| -------- | -------- | ----- | 
|200|OK|ResultString|


**响应参数**:


| 参数名称 | 参数说明 | 类型 | schema |
| -------- | -------- | ----- |----- | 
|code||integer(int32)|integer(int32)|
|message||string||
|data||string||


**响应示例**:
```javascript
{
	"code": 0,
	"message": "",
	"data": ""
}
```


## 新增笔记本


**接口地址**:`/notebook/create`


**请求方式**:`POST`


**请求数据类型**:`application/x-www-form-urlencoded,application/json`


**响应数据类型**:`*/*`


**接口描述**:


**请求示例**:


```javascript
{
  "id": "",
  "name": "",
  "isFeaatured": 0,
  "cover": "",
  "summary": "",
  "createdAt": "",
  "updatedAt": "",
  "createdBy": "",
  "updatedBy": "",
  "deleted": 0
}
```


**请求参数**:


| 参数名称 | 参数说明 | 请求类型    | 是否必须 | 数据类型 | schema |
| -------- | -------- | ----- | -------- | -------- | ------ |
|notebookDO|笔记表|body|true|NotebookDO|NotebookDO|
|&emsp;&emsp;id|主键||false|string||
|&emsp;&emsp;name|笔记名称||false|string||
|&emsp;&emsp;isFeaatured|是否精选||false|integer(int32)||
|&emsp;&emsp;cover|封面||false|string||
|&emsp;&emsp;summary|摘要||false|string||
|&emsp;&emsp;createdAt|创建时间||false|string(date-time)||
|&emsp;&emsp;updatedAt|更新时间||false|string(date-time)||
|&emsp;&emsp;createdBy|创建者||false|string||
|&emsp;&emsp;updatedBy|更新人||false|string||
|&emsp;&emsp;deleted|逻辑删除||false|integer(int32)||


**响应状态**:


| 状态码 | 说明 | schema |
| -------- | -------- | ----- | 
|200|OK|ResultNotebookVO|


**响应参数**:


| 参数名称 | 参数说明 | 类型 | schema |
| -------- | -------- | ----- |----- | 
|code||integer(int32)|integer(int32)|
|message||string||
|data||NotebookVO|NotebookVO|
|&emsp;&emsp;id|笔记本ID|string||
|&emsp;&emsp;name|笔记本名称|string||
|&emsp;&emsp;isFeatured|是否精选（1-是，0-否）|integer(int32)||
|&emsp;&emsp;cover|封面图片URL|string||
|&emsp;&emsp;summary|摘要|string||
|&emsp;&emsp;sourceCount|资料数量|integer(int32)||
|&emsp;&emsp;noteCount|笔记数量|integer(int32)||
|&emsp;&emsp;createdAt|创建时间|string(date-time)||
|&emsp;&emsp;updatedAt|更新时间|string(date-time)||


**响应示例**:
```javascript
{
	"code": 0,
	"message": "",
	"data": {
		"id": "",
		"name": "",
		"isFeatured": 0,
		"cover": "",
		"summary": "",
		"sourceCount": 0,
		"noteCount": 0,
		"createdAt": "",
		"updatedAt": ""
	}
}
```


## 查询笔记本列表


**接口地址**:`/notebook/list`


**请求方式**:`GET`


**请求数据类型**:`application/x-www-form-urlencoded`


**响应数据类型**:`*/*`


**接口描述**:


**请求参数**:


| 参数名称 | 参数说明 | 请求类型    | 是否必须 | 数据类型 | schema |
| -------- | -------- | ----- | -------- | -------- | ------ |
|isFeatured|是否精选（1-精选，其他-不限制）|query|false|integer(int32)||
|keyword|搜索关键词（匹配名称或摘要）|query|false|string||


**响应状态**:


| 状态码 | 说明 | schema |
| -------- | -------- | ----- | 
|200|OK|ResultListNotebookVO|


**响应参数**:


| 参数名称 | 参数说明 | 类型 | schema |
| -------- | -------- | ----- |----- | 
|code||integer(int32)|integer(int32)|
|message||string||
|data||array|NotebookVO|
|&emsp;&emsp;id|笔记本ID|string||
|&emsp;&emsp;name|笔记本名称|string||
|&emsp;&emsp;isFeatured|是否精选（1-是，0-否）|integer(int32)||
|&emsp;&emsp;cover|封面图片URL|string||
|&emsp;&emsp;summary|摘要|string||
|&emsp;&emsp;sourceCount|资料数量|integer(int32)||
|&emsp;&emsp;noteCount|笔记数量|integer(int32)||
|&emsp;&emsp;createdAt|创建时间|string(date-time)||
|&emsp;&emsp;updatedAt|更新时间|string(date-time)||


**响应示例**:
```javascript
{
	"code": 0,
	"message": "",
	"data": [
		{
			"id": "",
			"name": "",
			"isFeatured": 0,
			"cover": "",
			"summary": "",
			"sourceCount": 0,
			"noteCount": 0,
			"createdAt": "",
			"updatedAt": ""
		}
	]
}
```


## 分页查询笔记本列表


**接口地址**:`/notebook/page`


**请求方式**:`POST`


**请求数据类型**:`application/x-www-form-urlencoded,application/json`


**响应数据类型**:`*/*`


**接口描述**:


**请求示例**:


```javascript
{
  "page": 1,
  "sortingFields": [
    {
      "field": "",
      "order": ""
    }
  ],
  "per_page": 10
}
```


**请求参数**:


| 参数名称 | 参数说明 | 请求类型    | 是否必须 | 数据类型 | schema |
| -------- | -------- | ----- | -------- | -------- | ------ |
|sortablePageParam|可排序的分页参数|body|true|SortablePageParam|SortablePageParam|
|&emsp;&emsp;page|页码，从 1 开始||true|integer(int32)||
|&emsp;&emsp;sortingFields|排序字段||false|array|SortingField|
|&emsp;&emsp;&emsp;&emsp;field|||false|string||
|&emsp;&emsp;&emsp;&emsp;order|||false|string||
|&emsp;&emsp;per_page|每页条数，最大值为 100||true|integer(int32)||


**响应状态**:


| 状态码 | 说明 | schema |
| -------- | -------- | ----- | 
|200|OK|ResultPageResultNotebookVO|


**响应参数**:


| 参数名称 | 参数说明 | 类型 | schema |
| -------- | -------- | ----- |----- | 
|code||integer(int32)|integer(int32)|
|message||string||
|data||PageResultNotebookVO|PageResultNotebookVO|
|&emsp;&emsp;total|总量|integer(int64)||
|&emsp;&emsp;pages|总页数|integer(int32)||
|&emsp;&emsp;items|数据|array|NotebookVO|
|&emsp;&emsp;&emsp;&emsp;id|笔记本ID|string||
|&emsp;&emsp;&emsp;&emsp;name|笔记本名称|string||
|&emsp;&emsp;&emsp;&emsp;isFeatured|是否精选（1-是，0-否）|integer(int32)||
|&emsp;&emsp;&emsp;&emsp;cover|封面图片URL|string||
|&emsp;&emsp;&emsp;&emsp;summary|摘要|string||
|&emsp;&emsp;&emsp;&emsp;sourceCount|资料数量|integer(int32)||
|&emsp;&emsp;&emsp;&emsp;noteCount|笔记数量|integer(int32)||
|&emsp;&emsp;&emsp;&emsp;createdAt|创建时间|string(date-time)||
|&emsp;&emsp;&emsp;&emsp;updatedAt|更新时间|string(date-time)||
|&emsp;&emsp;current_page|当前页|integer(int32)||


**响应示例**:
```javascript
{
	"code": 0,
	"message": "",
	"data": {
		"total": 0,
		"pages": 0,
		"items": [
			{
				"id": "",
				"name": "",
				"isFeatured": 0,
				"cover": "",
				"summary": "",
				"sourceCount": 0,
				"noteCount": 0,
				"createdAt": "",
				"updatedAt": ""
			}
		],
		"current_page": 0
	}
}
```


## 修改笔记本


**接口地址**:`/notebook/update`


**请求方式**:`PUT`


**请求数据类型**:`application/x-www-form-urlencoded,application/json`


**响应数据类型**:`*/*`


**接口描述**:


**请求示例**:


```javascript
{
  "id": "",
  "name": "",
  "isFeaatured": 0,
  "cover": "",
  "summary": "",
  "createdAt": "",
  "updatedAt": "",
  "createdBy": "",
  "updatedBy": "",
  "deleted": 0
}
```


**请求参数**:


| 参数名称 | 参数说明 | 请求类型    | 是否必须 | 数据类型 | schema |
| -------- | -------- | ----- | -------- | -------- | ------ |
|notebookDO|笔记表|body|true|NotebookDO|NotebookDO|
|&emsp;&emsp;id|主键||false|string||
|&emsp;&emsp;name|笔记名称||false|string||
|&emsp;&emsp;isFeaatured|是否精选||false|integer(int32)||
|&emsp;&emsp;cover|封面||false|string||
|&emsp;&emsp;summary|摘要||false|string||
|&emsp;&emsp;createdAt|创建时间||false|string(date-time)||
|&emsp;&emsp;updatedAt|更新时间||false|string(date-time)||
|&emsp;&emsp;createdBy|创建者||false|string||
|&emsp;&emsp;updatedBy|更新人||false|string||
|&emsp;&emsp;deleted|逻辑删除||false|integer(int32)||


**响应状态**:


| 状态码 | 说明 | schema |
| -------- | -------- | ----- | 
|200|OK|ResultString|


**响应参数**:


| 参数名称 | 参数说明 | 类型 | schema |
| -------- | -------- | ----- |----- | 
|code||integer(int32)|integer(int32)|
|message||string||
|data||string||


**响应示例**:
```javascript
{
	"code": 0,
	"message": "",
	"data": ""
}
```


# Repository Controller


## 根据ID查询资料


**接口地址**:`/repository/{id}`


**请求方式**:`GET`


**请求数据类型**:`application/x-www-form-urlencoded`


**响应数据类型**:`*/*`


**接口描述**:


**请求参数**:


| 参数名称 | 参数说明 | 请求类型    | 是否必须 | 数据类型 | schema |
| -------- | -------- | ----- | -------- | -------- | ------ |
|id|资料ID|path|true|string||


**响应状态**:


| 状态码 | 说明 | schema |
| -------- | -------- | ----- | 
|200|OK|ResultRepositoryVO|


**响应参数**:


| 参数名称 | 参数说明 | 类型 | schema |
| -------- | -------- | ----- |----- | 
|code||integer(int32)|integer(int32)|
|message||string||
|data||RepositoryVO|RepositoryVO|
|&emsp;&emsp;id|资料ID|string||
|&emsp;&emsp;notebookId|关联笔记本ID|string||
|&emsp;&emsp;name|资料名称|string||
|&emsp;&emsp;type|资料类型（音频、文件、网站等）|string||
|&emsp;&emsp;filePath|文件路径/访问地址|string||
|&emsp;&emsp;content|内容|string||
|&emsp;&emsp;parseStatus|资料解析状态（pending-待解析、processing-解析中、success-成功、failure-失败）|string||
|&emsp;&emsp;analysisStatus|AI分析状态（pending-待分析、processing-分析中、success-成功、failure-失败）|string||
|&emsp;&emsp;summary|AI分析结果-摘要|string||
|&emsp;&emsp;tags|AI分析结果-标签|array|string|
|&emsp;&emsp;createdAt|创建时间|string(date-time)||
|&emsp;&emsp;updatedAt|更新时间|string(date-time)||


**响应示例**:
```javascript
{
	"code": 0,
	"message": "",
	"data": {
		"id": "",
		"notebookId": "",
		"name": "",
		"type": "",
		"filePath": "",
		"content": "",
		"parseStatus": "",
		"analysisStatus": "",
		"summary": "",
		"tags": [],
		"createdAt": "",
		"updatedAt": ""
	}
}
```


## 删除资料


**接口地址**:`/repository/{id}`


**请求方式**:`DELETE`


**请求数据类型**:`application/x-www-form-urlencoded`


**响应数据类型**:`*/*`


**接口描述**:


**请求参数**:


| 参数名称 | 参数说明 | 请求类型    | 是否必须 | 数据类型 | schema |
| -------- | -------- | ----- | -------- | -------- | ------ |
|id|资料ID|path|true|string||


**响应状态**:


| 状态码 | 说明 | schema |
| -------- | -------- | ----- | 
|200|OK|ResultString|


**响应参数**:


| 参数名称 | 参数说明 | 类型 | schema |
| -------- | -------- | ----- |----- | 
|code||integer(int32)|integer(int32)|
|message||string||
|data||string||


**响应示例**:
```javascript
{
	"code": 0,
	"message": "",
	"data": ""
}
```


## 分析资料内容


**接口地址**:`/repository/analyze/{id}`


**请求方式**:`POST`


**请求数据类型**:`application/x-www-form-urlencoded`


**响应数据类型**:`*/*`


**接口描述**:<p>使用AI分析资料内容，生成摘要和标签</p>



**请求参数**:


| 参数名称 | 参数说明 | 请求类型    | 是否必须 | 数据类型 | schema |
| -------- | -------- | ----- | -------- | -------- | ------ |
|id|资料ID|path|true|string||


**响应状态**:


| 状态码 | 说明 | schema |
| -------- | -------- | ----- | 
|200|OK|ResultContentAnalysisVO|


**响应参数**:


| 参数名称 | 参数说明 | 类型 | schema |
| -------- | -------- | ----- |----- | 
|code||integer(int32)|integer(int32)|
|message||string||
|data||ContentAnalysisVO|ContentAnalysisVO|
|&emsp;&emsp;summary|内容摘要(100-200字)|string||
|&emsp;&emsp;tags|核心标签(3-5个)|array|string|


**响应示例**:
```javascript
{
	"code": 0,
	"message": "",
	"data": {
		"summary": "",
		"tags": []
	}
}
```


## 新增资料


**接口地址**:`/repository/create`


**请求方式**:`POST`


**请求数据类型**:`application/x-www-form-urlencoded,application/json`


**响应数据类型**:`*/*`


**接口描述**:


**请求示例**:


```javascript
{
  "notebookId": "",
  "name": "",
  "type": "",
  "filePath": "",
  "content": ""
}
```


**请求参数**:


| 参数名称 | 参数说明 | 请求类型    | 是否必须 | 数据类型 | schema |
| -------- | -------- | ----- | -------- | -------- | ------ |
|repositoryCreateDTO|创建资料请求|body|true|RepositoryCreateDTO|RepositoryCreateDTO|
|&emsp;&emsp;notebookId|关联笔记本ID||false|string||
|&emsp;&emsp;name|资料名称||false|string||
|&emsp;&emsp;type|资料类型（audio、file、website等）||false|string||
|&emsp;&emsp;filePath|文件路径/访问地址||false|string||
|&emsp;&emsp;content|内容||false|string||


**响应状态**:


| 状态码 | 说明 | schema |
| -------- | -------- | ----- | 
|200|OK|ResultRepositoryVO|


**响应参数**:


| 参数名称 | 参数说明 | 类型 | schema |
| -------- | -------- | ----- |----- | 
|code||integer(int32)|integer(int32)|
|message||string||
|data||RepositoryVO|RepositoryVO|
|&emsp;&emsp;id|资料ID|string||
|&emsp;&emsp;notebookId|关联笔记本ID|string||
|&emsp;&emsp;name|资料名称|string||
|&emsp;&emsp;type|资料类型（音频、文件、网站等）|string||
|&emsp;&emsp;filePath|文件路径/访问地址|string||
|&emsp;&emsp;content|内容|string||
|&emsp;&emsp;parseStatus|资料解析状态（pending-待解析、processing-解析中、success-成功、failure-失败）|string||
|&emsp;&emsp;analysisStatus|AI分析状态（pending-待分析、processing-分析中、success-成功、failure-失败）|string||
|&emsp;&emsp;summary|AI分析结果-摘要|string||
|&emsp;&emsp;tags|AI分析结果-标签|array|string|
|&emsp;&emsp;createdAt|创建时间|string(date-time)||
|&emsp;&emsp;updatedAt|更新时间|string(date-time)||


**响应示例**:
```javascript
{
	"code": 0,
	"message": "",
	"data": {
		"id": "",
		"notebookId": "",
		"name": "",
		"type": "",
		"filePath": "",
		"content": "",
		"parseStatus": "",
		"analysisStatus": "",
		"summary": "",
		"tags": [],
		"createdAt": "",
		"updatedAt": ""
	}
}
```


## 查询资料列表


**接口地址**:`/repository/list`


**请求方式**:`GET`


**请求数据类型**:`application/x-www-form-urlencoded`


**响应数据类型**:`*/*`


**接口描述**:


**请求参数**:


| 参数名称 | 参数说明 | 请求类型    | 是否必须 | 数据类型 | schema |
| -------- | -------- | ----- | -------- | -------- | ------ |
|notebookId|关联笔记本ID|query|false|string||
|keyword|搜索关键词（匹配名称或内容）|query|false|string||


**响应状态**:


| 状态码 | 说明 | schema |
| -------- | -------- | ----- | 
|200|OK|ResultListRepositoryVO|


**响应参数**:


| 参数名称 | 参数说明 | 类型 | schema |
| -------- | -------- | ----- |----- | 
|code||integer(int32)|integer(int32)|
|message||string||
|data||array|RepositoryVO|
|&emsp;&emsp;id|资料ID|string||
|&emsp;&emsp;notebookId|关联笔记本ID|string||
|&emsp;&emsp;name|资料名称|string||
|&emsp;&emsp;type|资料类型（音频、文件、网站等）|string||
|&emsp;&emsp;filePath|文件路径/访问地址|string||
|&emsp;&emsp;content|内容|string||
|&emsp;&emsp;parseStatus|资料解析状态（pending-待解析、processing-解析中、success-成功、failure-失败）|string||
|&emsp;&emsp;analysisStatus|AI分析状态（pending-待分析、processing-分析中、success-成功、failure-失败）|string||
|&emsp;&emsp;summary|AI分析结果-摘要|string||
|&emsp;&emsp;tags|AI分析结果-标签|array|string|
|&emsp;&emsp;createdAt|创建时间|string(date-time)||
|&emsp;&emsp;updatedAt|更新时间|string(date-time)||


**响应示例**:
```javascript
{
	"code": 0,
	"message": "",
	"data": [
		{
			"id": "",
			"notebookId": "",
			"name": "",
			"type": "",
			"filePath": "",
			"content": "",
			"parseStatus": "",
			"analysisStatus": "",
			"summary": "",
			"tags": [],
			"createdAt": "",
			"updatedAt": ""
		}
	]
}
```


## 根据笔记本ID查询资料列表


**接口地址**:`/repository/notebook/{notebookId}`


**请求方式**:`GET`


**请求数据类型**:`application/x-www-form-urlencoded`


**响应数据类型**:`*/*`


**接口描述**:


**请求参数**:


| 参数名称 | 参数说明 | 请求类型    | 是否必须 | 数据类型 | schema |
| -------- | -------- | ----- | -------- | -------- | ------ |
|notebookId|笔记本ID|path|true|string||


**响应状态**:


| 状态码 | 说明 | schema |
| -------- | -------- | ----- | 
|200|OK|ResultListRepositoryVO|


**响应参数**:


| 参数名称 | 参数说明 | 类型 | schema |
| -------- | -------- | ----- |----- | 
|code||integer(int32)|integer(int32)|
|message||string||
|data||array|RepositoryVO|
|&emsp;&emsp;id|资料ID|string||
|&emsp;&emsp;notebookId|关联笔记本ID|string||
|&emsp;&emsp;name|资料名称|string||
|&emsp;&emsp;type|资料类型（音频、文件、网站等）|string||
|&emsp;&emsp;filePath|文件路径/访问地址|string||
|&emsp;&emsp;content|内容|string||
|&emsp;&emsp;parseStatus|资料解析状态（pending-待解析、processing-解析中、success-成功、failure-失败）|string||
|&emsp;&emsp;analysisStatus|AI分析状态（pending-待分析、processing-分析中、success-成功、failure-失败）|string||
|&emsp;&emsp;summary|AI分析结果-摘要|string||
|&emsp;&emsp;tags|AI分析结果-标签|array|string|
|&emsp;&emsp;createdAt|创建时间|string(date-time)||
|&emsp;&emsp;updatedAt|更新时间|string(date-time)||


**响应示例**:
```javascript
{
	"code": 0,
	"message": "",
	"data": [
		{
			"id": "",
			"notebookId": "",
			"name": "",
			"type": "",
			"filePath": "",
			"content": "",
			"parseStatus": "",
			"analysisStatus": "",
			"summary": "",
			"tags": [],
			"createdAt": "",
			"updatedAt": ""
		}
	]
}
```


## 分页查询资料列表


**接口地址**:`/repository/page`


**请求方式**:`POST`


**请求数据类型**:`application/x-www-form-urlencoded,application/json`


**响应数据类型**:`*/*`


**接口描述**:


**请求示例**:


```javascript
{
  "page": 1,
  "sortingFields": [
    {
      "field": "",
      "order": ""
    }
  ],
  "per_page": 10
}
```


**请求参数**:


| 参数名称 | 参数说明 | 请求类型    | 是否必须 | 数据类型 | schema |
| -------- | -------- | ----- | -------- | -------- | ------ |
|sortablePageParam|可排序的分页参数|body|true|SortablePageParam|SortablePageParam|
|&emsp;&emsp;page|页码，从 1 开始||true|integer(int32)||
|&emsp;&emsp;sortingFields|排序字段||false|array|SortingField|
|&emsp;&emsp;&emsp;&emsp;field|||false|string||
|&emsp;&emsp;&emsp;&emsp;order|||false|string||
|&emsp;&emsp;per_page|每页条数，最大值为 100||true|integer(int32)||


**响应状态**:


| 状态码 | 说明 | schema |
| -------- | -------- | ----- | 
|200|OK|ResultPageResultRepositoryVO|


**响应参数**:


| 参数名称 | 参数说明 | 类型 | schema |
| -------- | -------- | ----- |----- | 
|code||integer(int32)|integer(int32)|
|message||string||
|data||PageResultRepositoryVO|PageResultRepositoryVO|
|&emsp;&emsp;total|总量|integer(int64)||
|&emsp;&emsp;pages|总页数|integer(int32)||
|&emsp;&emsp;items|数据|array|RepositoryVO|
|&emsp;&emsp;&emsp;&emsp;id|资料ID|string||
|&emsp;&emsp;&emsp;&emsp;notebookId|关联笔记本ID|string||
|&emsp;&emsp;&emsp;&emsp;name|资料名称|string||
|&emsp;&emsp;&emsp;&emsp;type|资料类型（音频、文件、网站等）|string||
|&emsp;&emsp;&emsp;&emsp;filePath|文件路径/访问地址|string||
|&emsp;&emsp;&emsp;&emsp;content|内容|string||
|&emsp;&emsp;&emsp;&emsp;parseStatus|资料解析状态（pending-待解析、processing-解析中、success-成功、failure-失败）|string||
|&emsp;&emsp;&emsp;&emsp;analysisStatus|AI分析状态（pending-待分析、processing-分析中、success-成功、failure-失败）|string||
|&emsp;&emsp;&emsp;&emsp;summary|AI分析结果-摘要|string||
|&emsp;&emsp;&emsp;&emsp;tags|AI分析结果-标签|array|string|
|&emsp;&emsp;&emsp;&emsp;createdAt|创建时间|string(date-time)||
|&emsp;&emsp;&emsp;&emsp;updatedAt|更新时间|string(date-time)||
|&emsp;&emsp;current_page|当前页|integer(int32)||


**响应示例**:
```javascript
{
	"code": 0,
	"message": "",
	"data": {
		"total": 0,
		"pages": 0,
		"items": [
			{
				"id": "",
				"notebookId": "",
				"name": "",
				"type": "",
				"filePath": "",
				"content": "",
				"parseStatus": "",
				"analysisStatus": "",
				"summary": "",
				"tags": [],
				"createdAt": "",
				"updatedAt": ""
			}
		],
		"current_page": 0
	}
}
```


## 重新解析资料


**接口地址**:`/repository/re-analyze/{id}`


**请求方式**:`POST`


**请求数据类型**:`application/x-www-form-urlencoded`


**响应数据类型**:`*/*`


**接口描述**:


**请求参数**:


| 参数名称 | 参数说明 | 请求类型    | 是否必须 | 数据类型 | schema |
| -------- | -------- | ----- | -------- | -------- | ------ |
|id|资料ID|path|true|string||


**响应状态**:


| 状态码 | 说明 | schema |
| -------- | -------- | ----- | 
|200|OK|ResultString|


**响应参数**:


| 参数名称 | 参数说明 | 类型 | schema |
| -------- | -------- | ----- |----- | 
|code||integer(int32)|integer(int32)|
|message||string||
|data||string||


**响应示例**:
```javascript
{
	"code": 0,
	"message": "",
	"data": ""
}
```


## 总结资料库并创建会话


**接口地址**:`/repository/summary-with-questions/{notebookId}`


**请求方式**:`GET`


**请求数据类型**:`application/x-www-form-urlencoded`


**响应数据类型**:`*/*`


**接口描述**:<p>使用AI总结资料库，生成标题、摘要和推荐问题，并创建会话存入消息</p>



**请求参数**:


| 参数名称 | 参数说明 | 请求类型    | 是否必须 | 数据类型 | schema |
| -------- | -------- | ----- | -------- | -------- | ------ |
|notebookId|笔记本ID|path|true|string||


**响应状态**:


| 状态码 | 说明 | schema |
| -------- | -------- | ----- | 
|200|OK|ResultRepositorySummaryWithQuestionsVO|


**响应参数**:


| 参数名称 | 参数说明 | 类型 | schema |
| -------- | -------- | ----- |----- | 
|code||integer(int32)|integer(int32)|
|message||string||
|data||RepositorySummaryWithQuestionsVO|RepositorySummaryWithQuestionsVO|
|&emsp;&emsp;name|资料库标题|string||
|&emsp;&emsp;totalSummary|总体摘要|string||
|&emsp;&emsp;count|资料数量|integer(int32)||
|&emsp;&emsp;questions|推荐问题|array|string|


**响应示例**:
```javascript
{
	"code": 0,
	"message": "",
	"data": {
		"name": "",
		"totalSummary": "",
		"count": 0,
		"questions": []
	}
}
```


## 总结笔记本资料库


**接口地址**:`/repository/summary/{notebookId}`


**请求方式**:`GET`


**请求数据类型**:`application/x-www-form-urlencoded`


**响应数据类型**:`*/*`


**接口描述**:<p>使用AI总结指定笔记本中所有资料，生成标题和总体摘要</p>



**请求参数**:


| 参数名称 | 参数说明 | 请求类型    | 是否必须 | 数据类型 | schema |
| -------- | -------- | ----- | -------- | -------- | ------ |
|notebookId|笔记本ID|path|true|string||


**响应状态**:


| 状态码 | 说明 | schema |
| -------- | -------- | ----- | 
|200|OK|ResultNotebookVO|


**响应参数**:


| 参数名称 | 参数说明 | 类型 | schema |
| -------- | -------- | ----- |----- | 
|code||integer(int32)|integer(int32)|
|message||string||
|data||NotebookVO|NotebookVO|
|&emsp;&emsp;id|笔记本ID|string||
|&emsp;&emsp;name|笔记本名称|string||
|&emsp;&emsp;isFeatured|是否精选（1-是，0-否）|integer(int32)||
|&emsp;&emsp;cover|封面图片URL|string||
|&emsp;&emsp;summary|摘要|string||
|&emsp;&emsp;sourceCount|资料数量|integer(int32)||
|&emsp;&emsp;noteCount|笔记数量|integer(int32)||
|&emsp;&emsp;createdAt|创建时间|string(date-time)||
|&emsp;&emsp;updatedAt|更新时间|string(date-time)||


**响应示例**:
```javascript
{
	"code": 0,
	"message": "",
	"data": {
		"id": "",
		"name": "",
		"isFeatured": 0,
		"cover": "",
		"summary": "",
		"sourceCount": 0,
		"noteCount": 0,
		"createdAt": "",
		"updatedAt": ""
	}
}
```


## 修改资料


**接口地址**:`/repository/update`


**请求方式**:`PUT`


**请求数据类型**:`application/x-www-form-urlencoded,application/json`


**响应数据类型**:`*/*`


**接口描述**:


**请求示例**:


```javascript
{
  "id": "",
  "notebookId": "",
  "name": "",
  "type": "",
  "filePath": "",
  "content": ""
}
```


**请求参数**:


| 参数名称 | 参数说明 | 请求类型    | 是否必须 | 数据类型 | schema |
| -------- | -------- | ----- | -------- | -------- | ------ |
|repositoryUpdateDTO|更新资料请求|body|true|RepositoryUpdateDTO|RepositoryUpdateDTO|
|&emsp;&emsp;id|资料ID||false|string||
|&emsp;&emsp;notebookId|关联笔记本ID||false|string||
|&emsp;&emsp;name|资料名称||false|string||
|&emsp;&emsp;type|资料类型（audio、file、website等）||false|string||
|&emsp;&emsp;filePath|文件路径/访问地址||false|string||
|&emsp;&emsp;content|内容||false|string||


**响应状态**:


| 状态码 | 说明 | schema |
| -------- | -------- | ----- | 
|200|OK|ResultString|


**响应参数**:


| 参数名称 | 参数说明 | 类型 | schema |
| -------- | -------- | ----- |----- | 
|code||integer(int32)|integer(int32)|
|message||string||
|data||string||


**响应示例**:
```javascript
{
	"code": 0,
	"message": "",
	"data": ""
}
```


## 上传文件并创建资料


**接口地址**:`/repository/upload`


**请求方式**:`POST`


**请求数据类型**:`application/x-www-form-urlencoded,application/json`


**响应数据类型**:`*/*`


**接口描述**:


**请求参数**:


| 参数名称 | 参数说明 | 请求类型    | 是否必须 | 数据类型 | schema |
| -------- | -------- | ----- | -------- | -------- | ------ |
|notebookId|笔记本ID|query|true|string||
|file|文件|query|true|file||


**响应状态**:


| 状态码 | 说明 | schema |
| -------- | -------- | ----- | 
|200|OK|ResultRepositoryVO|


**响应参数**:


| 参数名称 | 参数说明 | 类型 | schema |
| -------- | -------- | ----- |----- | 
|code||integer(int32)|integer(int32)|
|message||string||
|data||RepositoryVO|RepositoryVO|
|&emsp;&emsp;id|资料ID|string||
|&emsp;&emsp;notebookId|关联笔记本ID|string||
|&emsp;&emsp;name|资料名称|string||
|&emsp;&emsp;type|资料类型（音频、文件、网站等）|string||
|&emsp;&emsp;filePath|文件路径/访问地址|string||
|&emsp;&emsp;content|内容|string||
|&emsp;&emsp;parseStatus|资料解析状态（pending-待解析、processing-解析中、success-成功、failure-失败）|string||
|&emsp;&emsp;analysisStatus|AI分析状态（pending-待分析、processing-分析中、success-成功、failure-失败）|string||
|&emsp;&emsp;summary|AI分析结果-摘要|string||
|&emsp;&emsp;tags|AI分析结果-标签|array|string|
|&emsp;&emsp;createdAt|创建时间|string(date-time)||
|&emsp;&emsp;updatedAt|更新时间|string(date-time)||


**响应示例**:
```javascript
{
	"code": 0,
	"message": "",
	"data": {
		"id": "",
		"notebookId": "",
		"name": "",
		"type": "",
		"filePath": "",
		"content": "",
		"parseStatus": "",
		"analysisStatus": "",
		"summary": "",
		"tags": [],
		"createdAt": "",
		"updatedAt": ""
	}
}
```