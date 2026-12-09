<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import contentConfig from '@/config/content.json'
import MarkdownViewer from '@/components/MarkdownViewer.vue'
import ArticleToc from '@/components/ArticleToc.vue'
import FontModeToggle from '@/components/FontModeToggle.vue'
import { columnSlug } from '@/config/columns.js'

const route = useRoute()
const router = useRouter()

const blogPost = ref(null)
const markdownContent = ref('')
const headings = ref([])
const loading = ref(true)
const error = ref(null)

const showToc = computed(() => headings.value.length >= 2)

/** 栏目徽章的目标链接；column 缺失或 slug 非法时返回 null，不渲染徽章 */
const columnLink = computed(() => {
  const slug = blogPost.value?.column ? columnSlug(blogPost.value.column) : ''
  return slug ? { name: 'blog', query: { column: slug } } : null
})

// Vite 构建时批量导入 docs 目录下所有 md 文件的原始内容
const docModules = import.meta.glob('../../blogs/*.md', { query: '?raw', import: 'default' })

// 上一篇 / 下一篇
const currentIndex = computed(() => contentConfig.findIndex((p) => p.slug === route.params.slug))
const prevPost = computed(() => (currentIndex.value > 0 ? contentConfig[currentIndex.value - 1] : null))
const nextPost = computed(() =>
  currentIndex.value >= 0 && currentIndex.value < contentConfig.length - 1
    ? contentConfig[currentIndex.value + 1]
    : null
)

// 去除 YAML front matter（--- 包裹的块）
function stripFrontMatter(raw) {
  return raw.replace(/^---[\s\S]*?---\r?\n?/, '').trimStart()
}

async function loadArticle(slug) {
  loading.value = true
  error.value = null
  markdownContent.value = ''
  headings.value = []

  const post = contentConfig.find((p) => p.slug === slug)
  blogPost.value = post

  if (!post) {
    error.value = '文章不存在'
    loading.value = false
    return
  }

  const matchKey = Object.keys(docModules).find((key) => key.endsWith('/' + post.filename))

  if (!matchKey) {
    error.value = `找不到文件：${post.filename}`
    loading.value = false
    return
  }

  try {
    const raw = await docModules[matchKey]()
    markdownContent.value = stripFrontMatter(raw)
  } catch (e) {
    error.value = '加载文章失败：' + e.message
  } finally {
    loading.value = false
  }
}

// 路由 slug 变化时重新加载（上一篇/下一篇切换场景）
watch(
  () => route.params.slug,
  (slug) => {
    loadArticle(slug)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
)

onMounted(() => loadArticle(route.params.slug))
</script>

<template>
  <div class="article-detail px-6 pt-14 pb-24">
    <!-- 单一参考系：Header / 正文 / 导航共享 max-w-3xl -->
    <div class="mx-auto w-full max-w-3xl">
      <button
        class="art-back flex items-center gap-1 mb-8 text-sm transition-colors"
        @click="router.back()"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="w-4 h-4"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fill-rule="evenodd"
            d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z"
            clip-rule="evenodd"
          />
        </svg>
        返回列表
      </button>

      <div v-if="loading" class="flex justify-center py-20">
        <div
          class="w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full animate-spin"
        ></div>
      </div>

      <div v-else-if="error" class="text-center py-20 text-gray-500 dark:text-gray-400">
        <p class="text-lg">{{ error }}</p>
      </div>

      <template v-else-if="blogPost">
        <header class="art-header mb-8 pb-6 border-b">
          <div class="flex flex-wrap items-center gap-2 mb-3">
            <router-link
              v-if="columnLink"
              :to="columnLink"
              class="art-column px-2 py-0.5 text-xs font-semibold rounded transition-colors"
            >
              {{ blogPost.column }}
            </router-link>
            <span
              v-for="tag in blogPost.tag"
              :key="tag"
              class="art-tag px-2 py-0.5 text-xs font-semibold rounded"
            >
              {{ tag }}
            </span>
          </div>
          <h1 class="art-title text-3xl font-bold mb-3">
            {{ blogPost.title }}
          </h1>
          <div class="flex items-center justify-between gap-3">
            <time class="art-meta text-sm">{{ blogPost.date }}</time>
            <FontModeToggle />
          </div>
        </header>

        <!-- 正文区：TOC 绝对定位到右侧页边距，不参与居中计算 -->
        <div class="relative">
          <div class="prose max-w-none prose-headings:scroll-mt-20">
            <MarkdownViewer :markdown="markdownContent" @headings="headings = $event" />
          </div>

          <ArticleToc
            v-if="showToc"
            :headings="headings"
            class="hidden xl:block absolute top-0 bottom-0 left-full ml-10 w-[220px] pointer-events-none"
          />
        </div>

        <nav class="art-pager mt-12 pt-6 border-t grid grid-cols-2 gap-4">
          <router-link
            v-if="prevPost"
            :to="{ name: 'blog-article', params: { slug: prevPost.slug } }"
            class="art-pager-link group flex flex-col gap-1 p-4 rounded-lg border transition-colors"
          >
            <span class="art-pager-label flex items-center gap-1 text-xs transition-colors">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="w-3.5 h-3.5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fill-rule="evenodd"
                  d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z"
                  clip-rule="evenodd"
                />
              </svg>
              Previous
            </span>
            <span class="art-pager-title text-sm font-medium line-clamp-2 transition-colors">
              {{ prevPost.title }}
            </span>
          </router-link>
          <div v-else></div>

          <router-link
            v-if="nextPost"
            :to="{ name: 'blog-article', params: { slug: nextPost.slug } }"
            class="art-pager-link group flex flex-col items-end gap-1 p-4 rounded-lg border transition-colors"
          >
            <span class="art-pager-label flex items-center gap-1 text-xs transition-colors">
              Next
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="w-3.5 h-3.5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fill-rule="evenodd"
                  d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
                  clip-rule="evenodd"
                />
              </svg>
            </span>
            <span
              class="art-pager-title text-sm font-medium text-right line-clamp-2 transition-colors"
            >
              {{ nextPost.title }}
            </span>
          </router-link>
          <div v-else></div>
        </nav>
      </template>
    </div>
  </div>
</template>
