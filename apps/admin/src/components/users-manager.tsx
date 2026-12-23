'use client'

import { useCallback, useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import type { Locale } from '@cig/core'
import { dictEn, dictEs, type DictionaryKey } from '@cig/core/client'

interface UserRow {
  id: string
  email: string
  full_name: string
  locale: string
  is_active: boolean
  last_login_at: string | null
  roles: string[]
}

interface RoleRow {
  code: string
  name_es: string
  name_en: string
}

interface PlantRow {
  id: string
  code: string
  name: string
}

export function UsersManager({ locale }: { locale: Locale }) {
  const dict = locale === 'en' ? dictEn : dictEs
  const t = (key: DictionaryKey) => dict[key] ?? key
  const [users, setUsers] = useState<UserRow[]>([])
  const [roles, setRoles] = useState<RoleRow[]>([])
  const [plants, setPlants] = useState<PlantRow[]>([])
  const [editing, setEditing] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)

  const [form, setForm] = useState({ email: '', fullName: '', password: '' })
  const [formRoles, setFormRoles] = useState<string[]>([])
  const [formPlants, setFormPlants] = useState<string[]>([])
  const [editRoles, setEditRoles] = useState<string[]>([])
  const [editPlants, setEditPlants] = useState<string[]>([])
  const [editActive, setEditActive] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    const [u, r, p] = await Promise.all([
      fetch('/api/admin/users').then((res) => res.json() as Promise<{ users: UserRow[] }>),
      fetch('/api/roles').then((res) => res.json() as Promise<{ roles: RoleRow[] }>),
      fetch('/api/plants').then((res) => res.json() as Promise<{ plants: PlantRow[] }>),
    ])
    setUsers(u.users ?? [])
    setRoles(r.roles ?? [])
    setPlants(p.plants ?? [])
    setLoading(false)
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function createUser(event: React.FormEvent): Promise<void> {
    event.preventDefault()
    setMessage('')
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...form, roles: formRoles, plants: formPlants }),
    })
    if (res.ok) {
      setMessage(t('admin.userCreated'))
      setForm({ email: '', fullName: '', password: '' })
      setFormRoles([])
      setFormPlants([])
      setShowCreate(false)
      await load()
    } else {
      const body = (await res.json().catch(() => ({}))) as { message?: string }
      setMessage(body.message ?? t('error.server'))
    }
  }

  async function saveUser(userId: string): Promise<void> {
    setMessage('')
    const res = await fetch(`/api/admin/users/${userId}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ roles: editRoles, plants: editPlants, isActive: editActive }),
    })
    if (res.ok) {
      setEditing(null)
      await load()
    } else {
      const body = (await res.json().catch(() => ({}))) as { message?: string }
      setMessage(body.message ?? t('error.server'))
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button type="button" className="btn-primary" onClick={() => setShowCreate(!showCreate)}>
          <Plus className="h-4 w-4" />
          {t('admin.createUser')}
        </button>
      </div>

      {showCreate && (
        <form onSubmit={createUser} className="card p-5 space-y-4 max-w-xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">{t('admin.fullName')}</label>
              <input
                className="input"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </div>
            <div>
              <label className="label">{t('auth.email')}</label>
              <input
                type="email"
                className="input"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="label">{t('auth.password')}</label>
            <input
              type="password"
              className="input"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">{t('admin.assignRoles')}</label>
              <div className="space-y-1">
                {roles.map((r) => (
                  <label key={r.code} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={formRoles.includes(r.code)}
                      onChange={(e) =>
                        setFormRoles(e.target.checked ? [...formRoles, r.code] : formRoles.filter((c) => c !== r.code))
                      }
                    />
                    {locale === 'en' ? r.name_en : r.name_es}
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="label">{t('admin.assignPlants')}</label>
              <div className="space-y-1">
                {plants.map((p) => (
                  <label key={p.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={formPlants.includes(p.id)}
                      onChange={(e) =>
                        setFormPlants(e.target.checked ? [...formPlants, p.id] : formPlants.filter((c) => c !== p.id))
                      }
                    />
                    {p.code} — {p.name}
                  </label>
                ))}
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="submit" className="btn-primary">
              {t('common.create')}
            </button>
          </div>
        </form>
      )}

      {message !== '' && <p className="text-sm text-red-600">{message}</p>}

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[640px]">
          <thead className="border-b border-foreground/10">
            <tr>
              <th className="th">{t('auth.email')}</th>
              <th className="th">{t('admin.fullName')}</th>
              <th className="th">{t('admin.roleName')}</th>
              <th className="th">{t('admin.isActive')}</th>
              <th className="th" />
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={5} className="td text-center py-6 text-foreground/50">
                  {t('common.loading')}
                </td>
              </tr>
            )}
            {users.map((user) => (
              <tr key={user.id} className="border-b border-foreground/5 last:border-0">
                <td className="td">{user.email}</td>
                <td className="td">{user.full_name}</td>
                <td className="td">
                  {editing === user.id ? (
                    <div className="space-y-1">
                      {roles.map((r) => (
                        <label key={r.code} className="flex items-center gap-2 text-xs">
                          <input
                            type="checkbox"
                            checked={editRoles.includes(r.code)}
                            onChange={(e) =>
                              setEditRoles(
                                e.target.checked ? [...editRoles, r.code] : editRoles.filter((c) => c !== r.code),
                              )
                            }
                          />
                          {r.code}
                        </label>
                      ))}
                    </div>
                  ) : (
                    user.roles.join(', ')
                  )}
                </td>
                <td className="td">
                  {editing === user.id ? (
                    <input
                      type="checkbox"
                      checked={editActive}
                      onChange={(e) => setEditActive(e.target.checked)}
                    />
                  ) : user.is_active ? (
                    '✓'
                  ) : (
                    '✗'
                  )}
                </td>
                <td className="td text-right">
                  {editing === user.id ? (
                    <div className="flex gap-2 justify-end">
                      <button type="button" className="btn-primary !px-3 !py-1 text-xs" onClick={() => saveUser(user.id)}>
                        {t('common.save')}
                      </button>
                      <button
                        type="button"
                        className="btn-secondary !px-3 !py-1 text-xs"
                        onClick={() => setEditing(null)}
                      >
                        {t('common.cancel')}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="btn-secondary !px-3 !py-1 text-xs"
                      onClick={() => {
                        setEditing(user.id)
                        setEditRoles(user.roles)
                        setEditPlants([])
                        setEditActive(user.is_active)
                      }}
                    >
                      {t('common.edit')}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing !== null && (
        <div className="card p-4 max-w-md">
          <p className="label">{t('admin.assignPlants')}</p>
          <div className="space-y-1">
            {plants.map((p) => (
              <label key={p.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={editPlants.includes(p.id)}
                  onChange={(e) =>
                    setEditPlants(e.target.checked ? [...editPlants, p.id] : editPlants.filter((c) => c !== p.id))
                  }
                />
                {p.code} — {p.name}
              </label>
            ))}
          </div>
          <p className="text-xs text-foreground/50 mt-2">
            {locale === 'es' ? 'Sin plantas asignadas el usuario accede a todas.' : 'With no plants assigned the user can access all.'}
          </p>
        </div>
      )}
    </div>
  )
}
