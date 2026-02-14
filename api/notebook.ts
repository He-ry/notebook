export const API_BASE_URL = 'http://110.42.96.64:16069';

export interface NotebookVO {
  id: string;
  name: string;
  isFeatured: number;
  cover: string;
  summary: string;
  noteCount: number;
  createdAt: string;
  updatedAt: string;
  sourceCount: number;
  missionConfig?: MissionConfig;
}

export interface MissionConfig {
  audio_overview?: PodcastConfig;
  video_overview?: PodcastConfig;
  mind_map?: MindMapConfig;
}

export interface SortablePageParam {
  page: number;
  sortingFields?: SortingField[];
  per_page: number;
}

export interface SortingField {
  field: string;
  order: string;
}

export interface PageResult<T> {
  total: number;
  pages: number;
  items: T[];
  current_page: number;
}

export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

export interface FileVO {
  id: string | null;
  fileName: string;
  originalFileName: string;
  fileSize: number;
  thumbnail: string | null;
  url: string;
}

export interface RepositoryCreateParams {
  notebookId: string;
  filePath: string;
  name: string;
  size: number;
  type: RepositoryType;
}

export interface RepositoryVO {
  id: string;
  notebookId: string;
  name: string;
  type: string;
  filePath: string;
  content: string | null;
  parseStatus: 'pending' | 'processing' | 'success' | 'failure';
  analysisStatus: 'pending' | 'processing' | 'success' | 'failure';
  analysisRes: string | null;
  summary: string | null;
  tags: string[] | null;
  createdAt: string;
  updatedAt: string;
}

export type RepositoryType = 'pdf' | 'doc' | 'audio' | 'website' | 'text' | 'image';

export const notebookApi = {
  async getNotebookById(id: string): Promise<NotebookVO> {
    const response = await fetch(`${API_BASE_URL}/notebook/${id}`);
    const result: ApiResponse<NotebookVO> = await response.json();
    if (result.code === 500) {
      throw new Error('系统异常');
    }
    if (result.code === 200 && result.data) {
      return result.data;
    }
    throw new Error(result.message || '获取笔记本详情失败');
  },

  async getFeatured(): Promise<NotebookVO[]> {
    const response = await fetch(`${API_BASE_URL}/notebook/list?isFeatured=1`);
    const result: ApiResponse<NotebookVO[]> = await response.json();
  
    if (result.code === 500) {
      throw new Error('系统异常');
    }
    if (result.code === 200 && result.data) {
      return result.data;
    }
    throw new Error(result.message || '获取精选笔记本失败');
  },

  async getList(): Promise<NotebookVO[]> {
    const response = await fetch(`${API_BASE_URL}/notebook/list`);
    const result: ApiResponse<NotebookVO[]> = await response.json();
    if (result.code === 500) {
      throw new Error('系统异常');
    }
    if (result.code === 200 && result.data) {
      return result.data;
    }
    throw new Error(result.message || '获取笔记本列表失败');
  },

  async getNotebooksByPage(page: number = 1, perPage: number = 10): Promise<PageResult<NotebookVO>> {
    const response = await fetch(`${API_BASE_URL}/notebook/page`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        page,
        per_page: perPage,
        sortingFields: [
          {
            field: 'updatedAt',
            order: 'desc'
          }
        ]
      })
    });
    const result: ApiResponse<PageResult<NotebookVO>> = await response.json();
    if (result.code === 500) {
      throw new Error('系统异常');
    }
    if (result.code === 200 && result.data && Array.isArray(result.data.items)) {
      return result.data;
    }
    throw new Error(result.message || '获取笔记本分页失败');
  },

  async createNotebook(): Promise<NotebookVO> {
    const response = await fetch(`${API_BASE_URL}/notebook/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({})
    });
    const result: ApiResponse<NotebookVO> = await response.json();
    if (result.code === 500) {
      throw new Error('系统异常');
    }
    if (result.code === 200 && result.data) {
      return result.data;
    }
    throw new Error(result.message || '创建笔记本失败');
  },

  async uploadFile(file: File): Promise<FileVO> {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch(`${API_BASE_URL}/file`, {
      method: 'POST',
      body: formData
    });
    const result: ApiResponse<FileVO> = await response.json();
    if (result.code !== 200) {
      throw new Error(result.message || '文件上传失败');
    }
    if (result.data) {
      return result.data;
    }
    throw new Error('文件上传失败');
  },

  async createRepository(params: RepositoryCreateParams): Promise<RepositoryVO> {
    const response = await fetch(`${API_BASE_URL}/repository/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        notebookId: params.notebookId,
        filePath: params.filePath,
        name: params.name,
        size: params.size,
        type: params.type
      })
    });

    if (!response.ok) {
      throw new Error(`网络错误: ${response.status}`);
    }

    const result: ApiResponse<RepositoryVO> = await response.json();
    if (result.code !== 200) {
      if (result.code === 500) {
        throw new Error('系统异常');
      }
      throw new Error(result.message || '操作失败');
    }
    if (!result.data) {
      throw new Error('创建资料失败，返回数据为空');
    }
    return result.data;
  },

  async deleteNotebook(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/notebook/${id}`, {
      method: 'DELETE'
    });
    const result: ApiResponse<string> = await response.json();
    if (result.code === 500) {
      throw new Error('系统异常');
    }
    if (result.code === 200) {
      return;
    }
    throw new Error(result.message || '删除笔记本失败');
  },

  async updateNotebook(id: string, name: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/notebook/update`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        id,
        name
      })
    });
    const result: ApiResponse<string> = await response.json();
    if (result.code === 500) {
      throw new Error('系统异常');
    }
    if (result.code === 200) {
      return;
    }
    throw new Error(result.message || '更新笔记本失败');
  },

  async getRepositoryById(id: string): Promise<RepositoryVO> {
    const response = await fetch(`${API_BASE_URL}/repository/${id}`);
    if (!response.ok) {
      throw new Error(`网络错误: ${response.status}`);
    }
    const result: ApiResponse<RepositoryVO> = await response.json();
    if (result.code !== 200) {
      if (result.code === 500) {
        throw new Error('系统异常');
      }
      throw new Error(result.message || '获取资料失败');
    }
    if (!result.data) {
      throw new Error('获取资料失败，返回数据为空');
    }
    return result.data;
  },

  async getRepositoryList(notebookId: string): Promise<RepositoryVO[]> {
    const response = await fetch(`${API_BASE_URL}/repository/list?notebookId=${notebookId}`);
    if (!response.ok) {
      throw new Error(`网络错误: ${response.status}`);
    }
    const result: ApiResponse<RepositoryVO[]> = await response.json();
    if (result.code !== 200) {
      if (result.code === 500) {
        throw new Error('系统异常');
      }
      throw new Error(result.message || '获取资料列表失败');
    }
    return result.data || [];
  },

  async deleteRepository(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/repository/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) {
      throw new Error(`网络错误: ${response.status}`);
    }
    const result: ApiResponse<string> = await response.json();
    if (result.code !== 200) {
      if (result.code === 500) {
        throw new Error('系统异常');
      }
      throw new Error(result.message || '删除资料失败');
    }
    return;
  },

  async getSummaryWithQuestions(notebookId: string): Promise<{ name: string; totalSummary: string; count: number; questions: string[]; summaryStatus: number }> {
    const response = await fetch(`${API_BASE_URL}/repository/summary-with-questions/${notebookId}`);
    if (!response.ok) {
      throw new Error(`网络错误: ${response.status}`);
    }
    const result: ApiResponse<{ name: string; totalSummary: string; count: number; questions: string[]; summaryStatus: number }> = await response.json();
    if (result.code !== 200) {
      if (result.code === 500) {
        throw new Error('系统异常');
      }
      throw new Error(result.message || '获取总结失败');
    }
    return result.data || { name: '', totalSummary: '', count: 0, questions: [], summaryStatus: 0 };
  },

  async chat(notebookId: string, content: string, onChunk: (text: string) => void, signal?: AbortSignal, repositoryIds?: string[] | null): Promise<string> {
    const response = await fetch(`${API_BASE_URL}/conversation/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notebookId, content, repositoryIds }),
      signal
    });

    if (!response.ok) {
      try {
        const errorResult = await response.json();
        throw new Error(errorResult.message || `网络错误: ${response.status}`);
      } catch (e) {
        if (e instanceof Error && e.message !== `网络错误: ${response.status}`) {
          throw e;
        }
        throw new Error(`网络错误: ${response.status}`);
      }
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('无法获取响应流');
    }

    const decoder = new TextDecoder();
    let buffer = '';
    let fullContent = '';

    while (true) {
      if (signal?.aborted) {
        reader.cancel();
        break;
      }

      const { done, value } = await reader.read();
      
      if (done) {
        break;
      }

      buffer += decoder.decode(value, { stream: true });
      
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data:')) {
          const jsonStr = line.substring(5).trim();
          if (jsonStr) {
            try {
              const chunk = JSON.parse(jsonStr);
              fullContent += chunk;
              onChunk(fullContent);
            } catch (e) {
              console.warn('解析失败:', jsonStr);
            }
          }
        }
      }
    }

    return fullContent;
  },

  async getConversationMessages(notebookId: string): Promise<Array<{ id: string; role: 'user' | 'assistant'; content: string; createdAt: string }>> {
    const response = await fetch(`${API_BASE_URL}/conversation/messages/${notebookId}`);
    if (!response.ok) {
      throw new Error(`网络错误: ${response.status}`);
    }
    const result: ApiResponse<any> = await response.json();
    if (result.code !== 200) {
      if (result.code === 500) {
        throw new Error('系统异常');
      }
      throw new Error(result.message || '获取对话历史失败');
    }
    
    if (!result.data || !Array.isArray(result.data)) {
      return [];
    }
    
    return result.data.map((m: any) => {
      let content = '';
      if (typeof m.content === 'string') {
        content = m.content;
      } else if (typeof m.content === 'object' && m.content !== null) {
        if (m.content.totalSummary) {
          content = m.content.totalSummary;
        } else if (m.content.text) {
          content = m.content.text;
        } else {
          content = JSON.stringify(m.content);
        }
      } else if (typeof m.text === 'string') {
        content = m.text;
      }
      
      return {
        id: m.id || String(Date.now()),
        role: m.role as 'user' | 'assistant',
        text: content,
        likes: m.likes || 0,
        dislikes: m.dislikes || 0,
        messageId: m.id,
        createdAt: m.createdAt || new Date().toISOString()
      };
    });
  },

  async deleteConversationMessage(messageId: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/conversation/${messageId}`, {
      method: 'DELETE'
    });
    if (!response.ok) {
      throw new Error(`网络错误: ${response.status}`);
    }
    const result: ApiResponse<string> = await response.json();
    if (result.code !== 200) {
      if (result.code === 500) {
        throw new Error('系统异常');
      }
      throw new Error(result.message || '删除对话失败');
    }
  },

  async clearConversation(notebookId: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/conversation/${notebookId}`, {
      method: 'DELETE'
    });
    if (!response.ok) {
      throw new Error(`网络错误: ${response.status}`);
    }
    const result: ApiResponse<string> = await response.json();
    if (result.code !== 200) {
      if (result.code === 500) {
        throw new Error('系统异常');
      }
      throw new Error(result.message || '清空对话失败');
    }
  },

  async likeMessage(messageId: string, isLike: boolean): Promise<{ likes: number; dislikes: number }> {
    const response = await fetch(`${API_BASE_URL}/conversation/${messageId}/like`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isLike })
    });
    if (!response.ok) {
      throw new Error(`网络错误: ${response.status}`);
    }
    const result: ApiResponse<{ likes: number; dislikes: number }> = await response.json();
    if (result.code !== 200) {
      throw new Error(result.message || '操作失败');
    }
    return result.data;
  },

  async saveToNote(notebookId: string, messageId: string): Promise<{ id: string; notebookId: string; title: string; type: string; status: string; content: string; filePath: string; createdAt: string; updatedAt: string }> {
    const response = await fetch(`${API_BASE_URL}/conversation/save-to-note`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notebookId, messageId })
    });
    if (!response.ok) {
      throw new Error(`网络错误: ${response.status}`);
    }
    const result: ApiResponse<{ id: string; notebookId: string; title: string; type: string; status: string; content: string; filePath: string; createdAt: string; updatedAt: string }> = await response.json();
    if (result.code !== 200) {
      throw new Error(result.message || '操作失败');
    }
    return result.data;
  },

  async createPodcast(notebookId: string, repositoryIds: string[], title?: string, config?: PodcastConfig): Promise<Mission> {
    const response = await fetch(`${API_BASE_URL}/mission/podcast/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notebookId, repositoryIds, title, config })
    });
    if (!response.ok) {
      throw new Error(`网络错误: ${response.status}`);
    }
    const result: ApiResponse<Mission> = await response.json();
    if (result.code !== 200) {
      throw new Error(result.message || '操作失败');
    }
    return result.data;
  },

  async getMissionList(notebookId: string): Promise<Mission[]> {
    const response = await fetch(`${API_BASE_URL}/mission/list/${notebookId}`);
    if (!response.ok) {
      throw new Error(`网络错误: ${response.status}`);
    }
    const result: ApiResponse<Mission[]> = await response.json();
    if (result.code !== 200) {
      throw new Error(result.message || '操作失败');
    }
    return result.data || [];
  },

  async createMindmap(notebookId: string, repositoryIds: string[], title?: string, config?: MindMapConfig): Promise<Mission> {
    const response = await fetch(`${API_BASE_URL}/mission/mindmap/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notebookId, repositoryIds, title, config })
    });
    if (!response.ok) {
      throw new Error(`网络错误: ${response.status}`);
    }
    const result: ApiResponse<Mission> = await response.json();
    if (result.code !== 200) {
      throw new Error(result.message || '操作失败');
    }
    return result.data;
  },

  async deleteMission(missionId: string): Promise<string> {
    const response = await fetch(`${API_BASE_URL}/mission/${missionId}`, {
      method: 'DELETE'
    });
    if (!response.ok) {
      throw new Error(`网络错误: ${response.status}`);
    }
    const result: ApiResponse<string> = await response.json();
    if (result.code !== 200) {
      throw new Error(result.message || '操作失败');
    }
    return result.data;
  },

  async getMissionConfig(notebookId: string, type: string): Promise<{ type: string; config: PodcastConfig | MindMapConfig }> {
    const response = await fetch(`${API_BASE_URL}/mission/config?notebookId=${notebookId}&type=${type}`);
    if (!response.ok) {
      throw new Error(`网络错误: ${response.status}`);
    }
    const result: ApiResponse<{ type: string; config: PodcastConfig | MindMapConfig }> = await response.json();
    if (result.code !== 200) {
      throw new Error(result.message || '操作失败');
    }
    return result.data;
  },

  async updateMissionConfig(params: {
    notebookId: string;
    configType: 'audio_overview' | 'video_overview' | 'mind_map';
    podcastConfig?: PodcastConfig;
    mindMapConfig?: MindMapConfig;
  }): Promise<string> {
    const response = await fetch(`${API_BASE_URL}/notebook/mission-config`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
    });
    if (!response.ok) {
      throw new Error(`网络错误: ${response.status}`);
    }
    const result: ApiResponse<string> = await response.json();
    if (result.code !== 200) {
      throw new Error(result.message || '操作失败');
    }
    return result.data;
  }
};

export interface PodcastConfig {
  type?: 'deep_dive' | 'summary' | 'critique' | 'debate';
  length?: 'short' | 'medium' | 'long';
  dialect?: 'none' | 'sichuan' | 'cantonese' | 'henan';
  enableEmotion?: boolean;
  focusAreas?: string[];
  customPrompt?: string;
}

export interface MindMapConfig {
  depth?: 2 | 3 | 4;
  style?: 'simple' | 'detailed' | 'academic';
  centralTopic?: string;
  focusAreas?: string[];
  customPrompt?: string;
}

export interface MindMapContent {
  title: string;
  children: MindMapContent[];
}

export interface Mission {
  id: string;
  notebookId: string;
  title: string;
  repositoryIds: string[];
  type: string;
  status: 'pending' | 'processing' | 'success' | 'failure';
  content: string | null;
  filePath: string | null;
  duration: number | null;
  reason: string | null;
  createdAt: string;
  updatedAt: string;
}
